/**
 * Firestore security rules tests for comments.
 * Run: npm run test:rules
 */
const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  writeBatch,
  Timestamp,
  serverTimestamp,
} = require("firebase/firestore");

const PROJECT_ID = "cmp-news-rules-test";
const RULES_PATH = path.resolve(__dirname, "../../firestore.rules");

let testEnv;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: fs.readFileSync(RULES_PATH, "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

after(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "siteConfig", "comments"), { enabled: true });
  });
});

function authContext(uid, { emailVerified = true, email = "user@example.com" } = {}) {
  return testEnv.authenticatedContext(uid, {
    email,
    email_verified: emailVerified,
  });
}

async function seedUser(uid, { ageMinutes = 15, admin = false, banned = false, displayName = "Tester" } = {}) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    const createdAt = Timestamp.fromMillis(Date.now() - ageMinutes * 60 * 1000);
    const data = { createdAt };
    if (displayName != null) data.displayName = displayName;
    if (admin) data.admin = true;
    if (banned) data.banned = true;
    await setDoc(doc(db, "users", uid), data);
  });
}

async function seedComment(id, fields) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "comments", id), {
      postSlug: "/News/x/",
      authorUid: "author",
      authorName: "A",
      body: "Hello",
      createdAt: Timestamp.now(),
      status: "held",
      ...fields,
    });
  });
}

async function seedQuota(uid, fields) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "commentQuotas", uid), fields);
  });
}

function commentPayload(uid, overrides = {}) {
  return {
    postSlug: "/News/2026/11/27/example/",
    authorUid: uid,
    authorName: "Tester",
    body: "A fine on-topic comment.",
    createdAt: serverTimestamp(),
    status: "pending",
    ...overrides,
  };
}

async function tryCreateComment(db, uid, commentOverrides = {}, quotaOverrides = null) {
  const commentRef = doc(collection(db, "comments"));
  const quotaRef = doc(db, "commentQuotas", uid);
  const batch = writeBatch(db);

  const quota = quotaOverrides || {
    hourWindowStart: serverTimestamp(),
    hourCount: 1,
    dayWindowStart: serverTimestamp(),
    dayCount: 1,
    lastCommentId: commentRef.id,
  };

  batch.set(quotaRef, { ...quota, lastCommentId: commentRef.id }, { merge: true });
  batch.set(commentRef, commentPayload(uid, commentOverrides));
  await batch.commit();
  return commentRef.id;
}

describe("comments kill switch", () => {
  it("denies create when siteConfig/comments.enabled is false", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "siteConfig", "comments"), { enabled: false });
    });
    const uid = "user-kill";
    await seedUser(uid);
    const db = authContext(uid).firestore();
    await assertFails(tryCreateComment(db, uid));
  });
});

describe("auth gates", () => {
  it("denies unverified email", async () => {
    const uid = "user-unverified";
    await seedUser(uid);
    const db = authContext(uid, { emailVerified: false }).firestore();
    await assertFails(tryCreateComment(db, uid));
  });

  it("denies accounts younger than 10 minutes", async () => {
    const uid = "user-young";
    await seedUser(uid, { ageMinutes: 2 });
    const db = authContext(uid).firestore();
    await assertFails(tryCreateComment(db, uid));
  });

  it("denies banned users from creating comments", async () => {
    const uid = "user-banned";
    await seedUser(uid, { banned: true });
    const db = authContext(uid).firestore();
    await assertFails(tryCreateComment(db, uid));
  });

  it("denies clients setting banned on their profile", async () => {
    const uid = "user-self-ban";
    await seedUser(uid);
    const db = authContext(uid).firestore();
    await assertFails(updateDoc(doc(db, "users", uid), { banned: true }));
  });
});

describe("comment create validation", () => {
  it("allows a valid pending create with quota batch", async () => {
    const uid = "user-ok";
    await seedUser(uid);
    const db = authContext(uid).firestore();
    await assertSucceeds(tryCreateComment(db, uid));
  });

  it("denies client writing status approved", async () => {
    const uid = "user-spoof";
    await seedUser(uid);
    const db = authContext(uid).firestore();
    await assertFails(tryCreateComment(db, uid, { status: "approved" }));
  });

  it("denies create without quota update (lastCommentId mismatch)", async () => {
    const uid = "user-no-quota";
    await seedUser(uid);
    const db = authContext(uid).firestore();
    const commentRef = doc(collection(db, "comments"));
    // Quota points at a different id
    await assertFails(
      (async () => {
        const batch = writeBatch(db);
        batch.set(doc(db, "commentQuotas", uid), {
          hourWindowStart: serverTimestamp(),
          hourCount: 1,
          dayWindowStart: serverTimestamp(),
          dayCount: 1,
          lastCommentId: "not-this-comment",
        });
        batch.set(commentRef, commentPayload(uid));
        await batch.commit();
      })()
    );
  });

  it("denies two comment creates in one batch (single lastCommentId)", async () => {
    const uid = "user-double";
    await seedUser(uid);
    const db = authContext(uid).firestore();
    const c1 = doc(collection(db, "comments"));
    const c2 = doc(collection(db, "comments"));
    await assertFails(
      (async () => {
        const batch = writeBatch(db);
        batch.set(doc(db, "commentQuotas", uid), {
          hourWindowStart: serverTimestamp(),
          hourCount: 1,
          dayWindowStart: serverTimestamp(),
          dayCount: 1,
          lastCommentId: c1.id,
        });
        batch.set(c1, commentPayload(uid));
        batch.set(c2, commentPayload(uid));
        await batch.commit();
      })()
    );
  });
});

describe("per-user quotas", () => {
  it("denies sixth comment in the same hour", async () => {
    const uid = "user-hour";
    await seedUser(uid);
    const now = Timestamp.now();
    await seedQuota(uid, {
      hourWindowStart: now,
      hourCount: 5,
      dayWindowStart: now,
      dayCount: 5,
      lastCommentId: "prev",
    });
    const db = authContext(uid).firestore();
    await assertFails(
      tryCreateComment(db, uid, {}, {
        hourWindowStart: now,
        hourCount: 6,
        dayWindowStart: now,
        dayCount: 6,
        lastCommentId: "will-be-overwritten",
      })
    );
  });

  it("denies 21st comment in the same day", async () => {
    const uid = "user-day";
    await seedUser(uid);
    const now = Timestamp.now();
    // Hour window already elapsed so hour can reset; day still full.
    const hourAgo = Timestamp.fromMillis(Date.now() - HOUR_MS - 1000);
    await seedQuota(uid, {
      hourWindowStart: hourAgo,
      hourCount: 5,
      dayWindowStart: now,
      dayCount: 20,
      lastCommentId: "prev",
    });
    const db = authContext(uid).firestore();
    await assertFails(
      tryCreateComment(db, uid, {}, {
        hourWindowStart: serverTimestamp(),
        hourCount: 1,
        dayWindowStart: now,
        dayCount: 21,
        lastCommentId: "x",
      })
    );
  });

  it("denies the owner deleting their quota doc", async () => {
    const uid = "user-quota-del";
    await seedUser(uid);
    const now = Timestamp.now();
    await seedQuota(uid, {
      hourWindowStart: now,
      hourCount: 1,
      dayWindowStart: now,
      dayCount: 1,
      lastCommentId: "c",
    });
    const db = authContext(uid).firestore();
    await assertFails(deleteDoc(doc(db, "commentQuotas", uid)));
  });

  it("denies reusing lastCommentId without a new quota write", async () => {
    const uid = "user-reuse";
    await seedUser(uid);
    const now = Timestamp.now();
    await seedQuota(uid, {
      hourWindowStart: now,
      hourCount: 1,
      dayWindowStart: now,
      dayCount: 1,
      lastCommentId: "same-id",
    });
    const db = authContext(uid).firestore();
    await assertFails(setDoc(doc(db, "comments", "same-id"), commentPayload(uid)));
  });

  it("allows a second comment when the quota id advances", async () => {
    const uid = "user-second";
    await seedUser(uid);
    const now = Timestamp.now();
    await seedQuota(uid, {
      hourWindowStart: now,
      hourCount: 1,
      dayWindowStart: now,
      dayCount: 1,
      lastCommentId: "prev",
    });
    const db = authContext(uid).firestore();
    await assertSucceeds(
      tryCreateComment(db, uid, {}, {
        hourWindowStart: now,
        hourCount: 2,
        dayWindowStart: now,
        dayCount: 2,
        lastCommentId: "x",
      })
    );
  });

  it("allows hour reset after window elapses", async () => {
    const uid = "user-hour-reset";
    await seedUser(uid);
    const hourAgo = Timestamp.fromMillis(Date.now() - HOUR_MS - 1000);
    const dayStart = Timestamp.fromMillis(Date.now() - 2 * HOUR_MS);
    await seedQuota(uid, {
      hourWindowStart: hourAgo,
      hourCount: 5,
      dayWindowStart: dayStart,
      dayCount: 5,
      lastCommentId: "prev",
    });
    const db = authContext(uid).firestore();
    await assertSucceeds(
      tryCreateComment(db, uid, {}, {
        hourWindowStart: serverTimestamp(),
        hourCount: 1,
        dayWindowStart: dayStart,
        dayCount: 6,
        lastCommentId: "x",
      })
    );
  });
});

describe("reads and moderation privacy", () => {
  it("allows public read of approved comments", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "comments", "c1"), {
        postSlug: "/News/x/",
        authorUid: "author",
        authorName: "A",
        body: "Hello",
        createdAt: Timestamp.now(),
        status: "approved",
      });
    });
    const db = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(db, "comments", "c1")));
  });

  it("denies public read of pending comments", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "comments", "c2"), {
        postSlug: "/News/x/",
        authorUid: "author",
        authorName: "A",
        body: "Secret",
        createdAt: Timestamp.now(),
        status: "pending",
      });
    });
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, "comments", "c2")));
  });

  it("allows author to read their own pending comment", async () => {
    const uid = "author";
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "comments", "c3"), {
        postSlug: "/News/x/",
        authorUid: uid,
        authorName: "A",
        body: "Mine",
        createdAt: Timestamp.now(),
        status: "pending",
      });
    });
    const db = authContext(uid).firestore();
    await assertSucceeds(getDoc(doc(db, "comments", "c3")));
  });

  it("denies client read of commentModeration", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "commentModeration", "c1"), {
        reason: "spam",
        model: "grok",
        at: Timestamp.now(),
      });
    });
    const db = authContext("anyone").firestore();
    await assertFails(getDoc(doc(db, "commentModeration", "c1")));
  });

  it("denies client write of siteConfig", async () => {
    const db = authContext("admin-wannabe").firestore();
    await assertFails(setDoc(doc(db, "siteConfig", "comments"), { enabled: true }));
  });
});

describe("user profile", () => {
  it("allows creating own user doc once", async () => {
    const uid = "new-user";
    const db = authContext(uid).firestore();
    await assertSucceeds(setDoc(doc(db, "users", uid), { createdAt: serverTimestamp() }));
  });

  it("denies replacing createdAt on the user doc", async () => {
    const uid = "upd-user";
    await seedUser(uid);
    const db = authContext(uid).firestore();
    await assertFails(setDoc(doc(db, "users", uid), { createdAt: serverTimestamp() }, { merge: true }));
  });

  it("allows deleting own user doc", async () => {
    const uid = "del-user";
    await seedUser(uid);
    const db = authContext(uid).firestore();
    await assertSucceeds(deleteDoc(doc(db, "users", uid)));
  });

  it("denies a banned user deleting their profile (would lift the ban)", async () => {
    const uid = "banned-del";
    await seedUser(uid, { banned: true });
    const db = authContext(uid).firestore();
    await assertFails(deleteDoc(doc(db, "users", uid)));
  });

  it("denies reserved names written with separators or digits", async () => {
    const names = ["Site_Admin", "The  CMP  Branch", "TheCMPBranch", "Admin1", "CMP-Branch", "Mod 2", "Moderators"];
    for (const [i, displayName] of names.entries()) {
      const uid = `reserved-${i}`;
      const db = authContext(uid).firestore();
      await assertFails(setDoc(doc(db, "users", uid), { createdAt: serverTimestamp(), displayName }));
    }
  });

  it("allows ordinary names that contain staff words", async () => {
    const names = ["Modern Mike", "Editorial Fan", "Pat.Smith", "cmp_fan"];
    for (const [i, displayName] of names.entries()) {
      const uid = `ordinary-${i}`;
      const db = authContext(uid).firestore();
      await assertSucceeds(setDoc(doc(db, "users", uid), { createdAt: serverTimestamp(), displayName }));
    }
  });

  it("denies deleting another user doc", async () => {
    await seedUser("owner-user");
    const db = authContext("other-user").firestore();
    await assertFails(deleteDoc(doc(db, "users", "owner-user")));
  });

  it("denies a reserved display name", async () => {
    const uid = "user-reserved";
    const db = authContext(uid).firestore();
    await assertFails(setDoc(doc(db, "users", uid), {
      createdAt: serverTimestamp(),
      displayName: "Admin",
    }));
  });

  it("allows the owner to change displayName and denies setting admin", async () => {
    const uid = "user-rename";
    await seedUser(uid, { displayName: "Tester" });
    const db = authContext(uid).firestore();
    await assertSucceeds(updateDoc(doc(db, "users", uid), { displayName: "Reader Pat" }));
    await assertFails(updateDoc(doc(db, "users", uid), { admin: true }));
    await assertFails(updateDoc(doc(db, "users", uid), { displayName: "Moderator" }));
  });

  it("denies a comment whose authorName does not match the profile", async () => {
    const uid = "user-name";
    await seedUser(uid, { displayName: "Tester" });
    const db = authContext(uid).firestore();
    await assertFails(tryCreateComment(db, uid, { authorName: "Someone Else" }));
  });
});

describe("admin moderation", () => {
  it("allows admin to read held comments", async () => {
    await seedUser("admin-user", { admin: true });
    await seedComment("held1", { status: "held" });
    const db = authContext("admin-user").firestore();
    await assertSucceeds(getDoc(doc(db, "comments", "held1")));
  });

  it("denies non-admin reading others pending comments", async () => {
    await seedUser("reader");
    await seedComment("pend1", { status: "pending", authorUid: "someone-else" });
    const db = authContext("reader").firestore();
    await assertFails(getDoc(doc(db, "comments", "pend1")));
  });

  it("denies public read of a removed comment that still has text", async () => {
    await seedComment("rem1", { status: "removed", body: "hidden text" });
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, "comments", "rem1")));
  });

  it("allows public read of a removed comment after the body is cleared", async () => {
    await seedComment("rem-empty", { status: "removed", body: "" });
    const db = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(db, "comments", "rem-empty")));
  });

  it("allows the author to read a removed comment that still has text", async () => {
    await seedComment("rem-own", { status: "removed", body: "mine", authorUid: "author" });
    const db = authContext("author").firestore();
    await assertSucceeds(getDoc(doc(db, "comments", "rem-own")));
  });

  it("allows the public placeholder query and denies an unfiltered removed query", async () => {
    await seedComment("rem-empty-q", { status: "removed", body: "", postSlug: "/News/x/" });
    await seedComment("rem-secret-q", { status: "removed", body: "secret", postSlug: "/News/x/" });
    await seedComment("ok-q", { status: "approved", body: "public", postSlug: "/News/x/" });
    const db = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDocs(query(
      collection(db, "comments"),
      where("postSlug", "==", "/News/x/"),
      where("status", "==", "approved"),
      orderBy("createdAt", "asc"),
      limit(21)
    )));
    await assertSucceeds(getDocs(query(
      collection(db, "comments"),
      where("postSlug", "==", "/News/x/"),
      where("status", "==", "removed"),
      where("body", "==", ""),
      orderBy("createdAt", "asc"),
      limit(21)
    )));
    await assertFails(getDocs(query(
      collection(db, "comments"),
      where("postSlug", "==", "/News/x/"),
      where("status", "==", "removed"),
      orderBy("createdAt", "asc"),
      limit(21)
    )));
  });

  it("denies non-admin status update", async () => {
    await seedUser("reader");
    await seedComment("held2", { status: "held" });
    const db = authContext("reader").firestore();
    await assertFails(updateDoc(doc(db, "comments", "held2"), { status: "approved" }));
  });

  it("allows admin to change status only", async () => {
    await seedUser("admin-user", { admin: true });
    await seedComment("held3", { status: "held", body: "ok text" });
    const db = authContext("admin-user").firestore();
    await assertSucceeds(updateDoc(doc(db, "comments", "held3"), { status: "approved" }));
  });

  it("denies admin approving a comment with empty body", async () => {
    await seedUser("admin-user", { admin: true });
    await seedComment("empty1", { status: "removed", body: "" });
    const db = authContext("admin-user").firestore();
    await assertFails(updateDoc(doc(db, "comments", "empty1"), { status: "approved" }));
  });

  it("allows admin to set removed only by clearing the body", async () => {
    await seedUser("admin-user", { admin: true });
    await seedComment("ok1", { status: "approved", body: "goodbye" });
    const db = authContext("admin-user").firestore();
    await assertFails(updateDoc(doc(db, "comments", "ok1"), { status: "removed" }));
    await assertSucceeds(updateDoc(doc(db, "comments", "ok1"), { status: "removed", body: "" }));
  });

  it("denies admin changing body", async () => {
    await seedUser("admin-user", { admin: true });
    await seedComment("held4", { status: "held" });
    const db = authContext("admin-user").firestore();
    await assertFails(updateDoc(doc(db, "comments", "held4"), { body: "edited" }));
  });

  it("allows admin hard-delete", async () => {
    await seedUser("admin-user", { admin: true });
    await seedComment("wipe1", { status: "removed" });
    const db = authContext("admin-user").firestore();
    await assertSucceeds(deleteDoc(doc(db, "comments", "wipe1")));
  });

  it("allows author soft-remove and denies author hard-delete", async () => {
    const uid = "author-del";
    await seedUser(uid);
    await seedComment("own1", { status: "approved", body: "mine", authorUid: uid });
    const db = authContext(uid).firestore();
    await assertFails(deleteDoc(doc(db, "comments", "own1")));
    await assertSucceeds(updateDoc(doc(db, "comments", "own1"), { status: "removed", body: "" }));
  });

  it("denies author soft-remove of an unpublished comment", async () => {
    const uid = "author-unpub";
    await seedUser(uid);
    for (const status of ["pending", "held", "rejected"]) {
      await seedComment(`unpub-${status}`, { status, body: "mine", authorUid: uid });
    }
    const db = authContext(uid).firestore();
    for (const status of ["pending", "held", "rejected"]) {
      await assertFails(updateDoc(doc(db, "comments", `unpub-${status}`), { status: "removed", body: "" }));
    }
  });

  it("allows author hard-delete of an unpublished comment only", async () => {
    const uid = "author-hard";
    await seedUser(uid);
    await seedComment("hard-pending", { status: "pending", body: "mine", authorUid: uid });
    await seedComment("hard-removed", { status: "removed", body: "", authorUid: uid });
    await seedComment("hard-other", { status: "pending", body: "theirs", authorUid: "someone-else" });
    const db = authContext(uid).firestore();
    await assertSucceeds(deleteDoc(doc(db, "comments", "hard-pending")));
    await assertFails(deleteDoc(doc(db, "comments", "hard-removed")));
    await assertFails(deleteDoc(doc(db, "comments", "hard-other")));
  });

  it("denies non-author soft-remove", async () => {
    await seedUser("author-a");
    await seedUser("other-b");
    await seedComment("own2", { status: "approved", body: "x", authorUid: "author-a" });
    const db = authContext("other-b").firestore();
    await assertFails(updateDoc(doc(db, "comments", "own2"), { status: "removed", body: "" }));
  });
});

// Keep unused import referenced for clarity in day-reset scenarios.
assert.ok(DAY_MS > 0);
