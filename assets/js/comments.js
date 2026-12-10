/**
 * Post comments via Firebase Auth + Firestore.
 * One-shot reads only (getDoc / getDocs). No onSnapshot. No polling.
 * The public thread is paged, oldest page first.
 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  EmailAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updatePassword,
  deleteUser,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  setDoc,
  updateDoc,
  writeBatch,
  deleteDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app-check.js";
import { marked, Renderer } from "./vendor/marked.esm.js";
import DOMPurify from "./vendor/dompurify.esm.js";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const HOUR_CAP = 5;
const DAY_CAP = 20;
const BODY_MAX = 2000;
const PAGE_SIZE = 20;
const NAME_MAX = 40;
// Lets a just-expired quota window be reused when the device clock runs a little fast.
const QUOTA_RESET_MARGIN_MS = 5 * 60 * 1000;
const NEEDS_NAME_MESSAGE = "Choose a display name under Account before you comment. It is shown next to your comments.";

// The display name saved in users/{uid}. Empty until the reader chooses one.
let profileName = "";

const root = document.getElementById("comments");
if (!root) {
  // Comment block not on this page.
} else {
  boot(root).catch((err) => {
    console.error("Comments failed to start:", err);
    showStatus(root, "Comments could not be loaded.", "error");
  });
}

async function boot(rootEl) {
  const cfg = readConfig(rootEl);
  if (!cfg) {
    return;
  }

  const app = initializeApp({
    apiKey: cfg.apiKey,
    authDomain: cfg.authDomain,
    projectId: cfg.projectId,
    appId: cfg.appId,
  });

  if (cfg.appCheckSiteKey) {
    // Local serve: debug provider (flag may already be set in comments.html).
    const host = window.location.hostname;
    const local = host === "localhost" || host === "127.0.0.1";
    if (local) {
      // Must be set before initializeAppCheck.
      // eslint-disable-next-line no-undef
      self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }
    try {
      initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider(cfg.appCheckSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
    } catch (err) {
      console.error("[comments] App Check failed to initialize:", err);
      throw err;
    }
  } else if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    console.warn("[comments] No appCheckSiteKey — App Check is skipped, so no debug token will appear.");
  }

  const auth = getAuth(app);
  const db = getFirestore(app);
  const postSlug = cfg.postSlug;

  const listEl = document.getElementById("comments-list");
  const authWrap = document.getElementById("comments-auth");
  const signedOut = document.getElementById("comments-auth-signed-out");
  const signedIn = document.getElementById("comments-auth-signed-in");
  const userNameEl = document.getElementById("comments-user-name");
  const verifyHint = document.getElementById("comments-verify-hint");
  const compose = document.getElementById("comments-compose");
  const bodyInput = document.getElementById("comments-body");
  const charCount = document.getElementById("comments-char-count");

  const thread = {
    streams: [],
    pool: [],
    shown: [],
    own: [],
    hasMore: false,
    loadingMore: false,
    isAdmin: false,
    uid: null,
  };

  // Kill switch — one getDoc. If off, hide UI and stop (no comment queries).
  const configSnap = await getDoc(doc(db, "siteConfig", "comments"));
  const enabled = configSnap.exists() && configSnap.data().enabled === true;
  if (!enabled) {
    rootEl.hidden = true;
    return;
  }

  function renderThread() {
    let comments = thread.shown;
    let laterOwn = [];
    if (!thread.isAdmin) {
      const parts = partitionOwnComments(thread.shown, thread.own, thread.hasMore);
      comments = mergeComments(thread.shown, parts.inWindow);
      laterOwn = parts.later;
    }
    renderList(listEl, comments, thread.uid, db, thread.isAdmin, {
      hasMore: thread.hasMore,
      loadingMore: thread.loadingMore,
      laterOwn,
      onLoadMore: () => loadMore(),
      onDeleted: (id) => {
        const drop = (c) => c.id !== id;
        thread.shown = thread.shown.filter(drop);
        thread.own = thread.own.filter(drop);
        thread.pool = thread.pool.filter(drop);
        renderThread();
      },
      onStatus: (id, status, body) => {
        const apply = (c) => (c.id === id ? { ...c, status, body } : c);
        thread.shown = thread.shown.map(apply);
        thread.own = thread.own.map(apply);
        thread.pool = thread.pool.map(apply);
        renderThread();
      },
    });
  }

  async function reloadThread(isAdminUser) {
    thread.isAdmin = isAdminUser;
    thread.streams = newCommentStreams(db, postSlug, isAdminUser);
    thread.pool = [];
    thread.shown = [];
    thread.hasMore = false;
    try {
      const page = await takeCommentPage(thread);
      thread.shown = page.comments;
      thread.hasMore = page.hasMore;
    } catch (err) {
      console.error(err);
      showStatus(rootEl, "Comments could not be loaded.", "error");
    }
    renderThread();
  }

  async function loadMore() {
    if (thread.loadingMore || !thread.hasMore) return;
    thread.loadingMore = true;
    renderThread();
    try {
      clearStatus();
      const page = await takeCommentPage(thread);
      if (!page.comments.length) {
        thread.hasMore = false;
      } else {
        thread.shown = thread.shown.concat(page.comments);
        thread.hasMore = page.hasMore;
      }
    } catch (err) {
      console.error(err);
      showStatus(rootEl, "Could not load more comments.", "error");
    } finally {
      thread.loadingMore = false;
      renderThread();
    }
  }

  authWrap.hidden = false;
  wireAuthUi(auth, db);
  wireCompose(auth, db, postSlug, bodyInput, charCount, (comment) => {
    if (thread.isAdmin) thread.shown.push(comment);
    else thread.own.push(comment);
    renderThread();
  });

  // Token refresh calls this again. Reload only when the viewer changes,
  // so a loaded earlier page is not thrown away.
  let loadedKey = "";

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      signedOut.hidden = true;
      signedIn.hidden = false;
      const verified = !!user.emailVerified;
      verifyHint.hidden = verified;
      let nameOk = false;
      let banned = false;
      try {
        const ensured = await ensureUserDoc(db, user);
        nameOk = ensured.ok;
        banned = !!ensured.banned;
        if (banned) {
          showStatus(rootEl, ensured.error || "This account cannot post comments.", "error");
        } else if (ensured.needsName && verified) {
          showStatus(rootEl, ensured.error, "info");
          const accountPanel = document.getElementById("comments-account-panel");
          if (accountPanel) accountPanel.hidden = false;
        }
      } catch (err) {
        console.error(err);
        showStatus(rootEl, "Could not load your profile.", "error");
      }
      userNameEl.textContent = signedInLabel(user);
      syncAccountPanel(user);
      compose.hidden = !verified || !nameOk || banned;
      thread.uid = user.uid;
      try {
        const isAdminUser = await checkIsAdmin(db, user.uid);
        const key = `${user.uid}:${isAdminUser ? "admin" : "member"}`;
        if (loadedKey !== key) {
          loadedKey = key;
          thread.own = isAdminUser ? [] : await loadOwn(db, postSlug, user.uid);
          await reloadThread(isAdminUser);
        } else {
          renderThread();
        }
      } catch (err) {
        console.error(err);
        thread.own = [];
        await reloadThread(false);
      }
    } else {
      signedOut.hidden = false;
      signedIn.hidden = true;
      compose.hidden = true;
      verifyHint.hidden = true;
      const accountPanel = document.getElementById("comments-account-panel");
      if (accountPanel) accountPanel.hidden = true;
      thread.uid = null;
      thread.own = [];
      profileName = "";
      if (loadedKey !== "anon") {
        loadedKey = "anon";
        await reloadThread(false);
      } else {
        renderThread();
      }
    }
  });
}

function readConfig(rootEl) {
  const apiKey = rootEl.dataset.firebaseApiKey || "";
  const authDomain = rootEl.dataset.firebaseAuthDomain || "";
  const projectId = rootEl.dataset.firebaseProjectId || "";
  const appId = rootEl.dataset.firebaseAppId || "";
  const postSlug = rootEl.dataset.postSlug || "";
  if (!apiKey || !authDomain || !projectId || !appId || !postSlug) {
    return null;
  }
  return {
    apiKey,
    authDomain,
    projectId,
    appId,
    postSlug,
    appCheckSiteKey: rootEl.dataset.firebaseAppCheckSiteKey || "",
  };
}

function hasPasswordProvider(user) {
  return !!user?.providerData?.some((p) => p.providerId === "password");
}

function syncAccountPanel(user) {
  const nameInput = document.getElementById("comments-account-display-name");
  const passwordForm = document.getElementById("comments-account-password-form");
  const googleHint = document.getElementById("comments-account-google-hint");
  const deletePasswordWrap = document.getElementById("comments-delete-password-wrap");
  const deleteInput = document.getElementById("comments-delete-confirm-input");
  const deletePassword = document.getElementById("comments-delete-password");
  if (nameInput) {
    nameInput.value = profileName;
  }
  const emailPassword = hasPasswordProvider(user);
  if (passwordForm) passwordForm.hidden = !emailPassword;
  if (googleHint) googleHint.hidden = emailPassword;
  if (deletePasswordWrap) deletePasswordWrap.hidden = !emailPassword;
  if (deleteInput) deleteInput.value = "";
  if (deletePassword) deletePassword.value = "";
}

function wireAuthUi(auth, db) {
  const googleBtn = document.getElementById("comments-google-btn");
  const emailToggle = document.getElementById("comments-email-toggle");
  const emailForm = document.getElementById("comments-email-form");
  const registerBtn = document.getElementById("comments-email-register");
  const forgotBtn = document.getElementById("comments-forgot-password");
  const signOutBtn = document.getElementById("comments-signout-btn");
  const resendBtn = document.getElementById("comments-resend-verify");
  const accountToggle = document.getElementById("comments-account-toggle");
  const accountPanel = document.getElementById("comments-account-panel");
  const nameForm = document.getElementById("comments-account-name-form");
  const passwordForm = document.getElementById("comments-account-password-form");
  const userNameEl = document.getElementById("comments-user-name");
  const deleteConfirmSubmit = document.getElementById("comments-delete-confirm-submit");
  const deleteConfirmInput = document.getElementById("comments-delete-confirm-input");
  const deletePasswordInput = document.getElementById("comments-delete-password");

  googleBtn?.addEventListener("click", async () => {
    try {
      clearStatus();
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      showStatus(document.getElementById("comments"), authErrorMessage(err), "error");
    }
  });

  emailToggle?.addEventListener("click", () => {
    if (!emailForm) return;
    emailForm.hidden = !emailForm.hidden;
  });

  emailForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("comments-email").value.trim();
    const password = document.getElementById("comments-password").value;
    try {
      clearStatus();
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      showStatus(document.getElementById("comments"), authErrorMessage(err), "error");
    }
  });

  registerBtn?.addEventListener("click", async () => {
    const email = document.getElementById("comments-email").value.trim();
    const password = document.getElementById("comments-password").value;
    const name = normalizeDisplayName(document.getElementById("comments-display-name").value);
    const passwordError = passwordPolicyError(password);
    if (passwordError) {
      showStatus(document.getElementById("comments"), passwordError, "error");
      return;
    }
    if (name) {
      const nameError = displayNameError(name);
      if (nameError) {
        showStatus(document.getElementById("comments"), nameError, "error");
        return;
      }
    }
    try {
      clearStatus();
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (name) {
        await saveDisplayName(db, cred.user.uid, name);
        if (userNameEl) userNameEl.textContent = signedInLabel(cred.user);
        syncAccountPanel(cred.user);
      }
      await sendEmailVerification(cred.user);
      showStatus(
        document.getElementById("comments"),
        "Account created. Check your email to verify, then refresh this page.",
        "info"
      );
    } catch (err) {
      showStatus(document.getElementById("comments"), authErrorMessage(err), "error");
    }
  });

  forgotBtn?.addEventListener("click", async () => {
    const email = document.getElementById("comments-email")?.value.trim();
    if (!email) {
      showStatus(
        document.getElementById("comments"),
        "Enter your email above, then click Forgot password.",
        "error"
      );
      return;
    }
    try {
      clearStatus();
      await sendPasswordResetEmail(auth, email);
      showStatus(
        document.getElementById("comments"),
        "Password reset email sent. Check your inbox.",
        "info"
      );
    } catch (err) {
      showStatus(document.getElementById("comments"), authErrorMessage(err), "error");
    }
  });

  accountToggle?.addEventListener("click", () => {
    if (!accountPanel) return;
    accountPanel.hidden = !accountPanel.hidden;
    const user = auth.currentUser;
    if (user && !accountPanel.hidden) syncAccountPanel(user);
  });

  nameForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;
    const name = normalizeDisplayName(document.getElementById("comments-account-display-name").value);
    const nameError = displayNameError(name);
    if (nameError) {
      showStatus(document.getElementById("comments"), nameError, "error");
      return;
    }
    try {
      clearStatus();
      await saveDisplayName(db, user.uid, name);
      const ensured = await ensureUserDoc(db, user);
      if (userNameEl) userNameEl.textContent = signedInLabel(user);
      const compose = document.getElementById("comments-compose");
      if (compose) compose.hidden = !user.emailVerified || !ensured.ok;
      if (!ensured.ok) {
        showStatus(document.getElementById("comments"), ensured.error, "error");
        return;
      }
      showStatus(document.getElementById("comments"), "Display name updated. It applies to new comments.", "info");
    } catch (err) {
      console.error(err);
      showStatus(document.getElementById("comments"), "Could not save your display name.", "error");
    }
  });

  passwordForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user || !user.email || !hasPasswordProvider(user)) return;
    const currentPassword = document.getElementById("comments-account-current-password").value;
    const newPassword = document.getElementById("comments-account-new-password").value;
    const passwordError = passwordPolicyError(newPassword);
    if (passwordError) {
      showStatus(document.getElementById("comments"), passwordError, "error");
      return;
    }
    try {
      clearStatus();
      const cred = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, newPassword);
      passwordForm.reset();
      showStatus(document.getElementById("comments"), "Password updated.", "info");
    } catch (err) {
      showStatus(document.getElementById("comments"), authErrorMessage(err), "error");
    }
  });

  deleteConfirmSubmit?.addEventListener("click", async () => {
    const user = auth.currentUser;
    if (!user) return;
    const typed = (deleteConfirmInput?.value || "").trim();
    if (typed !== "delete") {
      showStatus(
        document.getElementById("comments"),
        'Type “delete” exactly to confirm account deletion.',
        "error"
      );
      return;
    }

    if (deleteConfirmSubmit) deleteConfirmSubmit.disabled = true;
    try {
      clearStatus();
      if (hasPasswordProvider(user)) {
        const password = deletePasswordInput?.value || "";
        if (!password || !user.email) {
          showStatus(document.getElementById("comments"), "Enter your current password to delete this account.", "error");
          return;
        }
        const cred = EmailAuthProvider.credential(user.email, password);
        await reauthenticateWithCredential(user, cred);
      } else {
        await reauthenticateWithPopup(user, new GoogleAuthProvider());
      }

      const uid = user.uid;
      // Best-effort cleanup while still authenticated.
      // Quota docs stay. Clients cannot delete them, or the rate limit could be reset.
      try {
        await deleteDoc(doc(db, "users", uid));
      } catch (err) {
        console.warn("Could not delete user profile doc:", err);
      }

      await deleteUser(user);
      showStatus(document.getElementById("comments"), "Account deleted.", "info");
    } catch (err) {
      showStatus(document.getElementById("comments"), authErrorMessage(err), "error");
    } finally {
      if (deleteConfirmSubmit) deleteConfirmSubmit.disabled = false;
    }
  });

  signOutBtn?.addEventListener("click", async () => {
    await signOut(auth);
  });

  resendBtn?.addEventListener("click", async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      await sendEmailVerification(user);
      showStatus(document.getElementById("comments"), "Verification email sent.", "info");
    } catch (err) {
      showStatus(document.getElementById("comments"), authErrorMessage(err), "error");
    }
  });
}

function wireCompose(auth, db, postSlug, bodyInput, charCount, onPosted) {
  bodyInput?.addEventListener("input", () => {
    if (charCount) charCount.textContent = String(bodyInput.value.length);
  });

  document.querySelector(".comments-md-toolbar")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-md]");
    if (!btn || !bodyInput) return;
    e.preventDefault();
    applyMarkdownAction(bodyInput, btn.dataset.md);
    if (charCount) charCount.textContent = String(bodyInput.value.length);
    bodyInput.focus();
  });

  document.getElementById("comments-compose")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;
    if (!user.emailVerified) {
      showStatus(document.getElementById("comments"), "Verify your email before commenting.", "error");
      return;
    }

    const body = bodyInput.value.trim();
    if (body.length < 1 || body.length > BODY_MAX) {
      showStatus(document.getElementById("comments"), "Comment must be 1–2000 characters.", "error");
      return;
    }

    const submitBtn = document.getElementById("comments-submit");
    if (submitBtn) submitBtn.disabled = true;

    try {
      clearStatus();
      const ensured = await ensureUserDoc(db, user);
      if (!ensured.ok) {
        showStatus(document.getElementById("comments"), ensured.error, "error");
        return;
      }
      const commentRef = doc(collection(db, "comments"));
      const quotaRef = doc(db, "commentQuotas", user.uid);
      const quotaSnap = await getDoc(quotaRef);
      const now = Date.now();
      const nextQuota = nextQuotaFields(quotaSnap.exists() ? quotaSnap.data() : null, now, commentRef.id);

      const batch = writeBatch(db);
      batch.set(quotaRef, nextQuota, { merge: true });
      batch.set(commentRef, {
        postSlug,
        authorUid: user.uid,
        authorName: ensured.name,
        body,
        createdAt: serverTimestamp(),
        status: "pending",
      });
      await batch.commit();

      bodyInput.value = "";
      if (charCount) charCount.textContent = "0";

      // Local-only append — no refetch, no listener.
      onPosted?.({
        id: commentRef.id,
        authorName: ensured.name,
        body,
        createdAt: new Date(),
        status: "pending",
        authorUid: user.uid,
      });

      showStatus(
        document.getElementById("comments"),
        "Comment submitted and awaiting moderation.",
        "info"
      );
    } catch (err) {
      console.error(err);
      showStatus(document.getElementById("comments"), commentErrorMessage(err), "error");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

function nextQuotaFields(existing, nowMs, commentId) {
  const hourStart = existing?.hourWindowStart?.toMillis?.()
    ?? (typeof existing?.hourWindowStart?.seconds === "number"
      ? existing.hourWindowStart.seconds * 1000
      : null);
  const dayStart = existing?.dayWindowStart?.toMillis?.()
    ?? (typeof existing?.dayWindowStart?.seconds === "number"
      ? existing.dayWindowStart.seconds * 1000
      : null);

  let hourCount = existing?.hourCount ?? 0;
  let dayCount = existing?.dayCount ?? 0;
  // Reset only once the window has clearly expired. Rules compare against server
  // time, and an increment in the old window is always accepted under the cap.
  const resetHour = hourStart == null || nowMs - hourStart >= HOUR_MS + QUOTA_RESET_MARGIN_MS;
  const resetDay = dayStart == null || nowMs - dayStart >= DAY_MS + QUOTA_RESET_MARGIN_MS;

  if (resetHour) hourCount = 0;
  if (resetDay) dayCount = 0;

  if (hourCount >= HOUR_CAP) {
    throw Object.assign(new Error("Hourly comment limit reached. Try again later."), { code: "quota/hour" });
  }
  if (dayCount >= DAY_CAP) {
    throw Object.assign(new Error("Daily comment limit reached. Try again tomorrow."), { code: "quota/day" });
  }

  // Window starts use serverTimestamp on reset so rules can require == request.time.
  return {
    hourWindowStart: resetHour ? serverTimestamp() : existing.hourWindowStart,
    hourCount: hourCount + 1,
    dayWindowStart: resetDay ? serverTimestamp() : existing.dayWindowStart,
    dayCount: dayCount + 1,
    lastCommentId: commentId,
  };
}

async function ensureUserDoc(db, user) {
  const ref = doc(db, "users", user.uid);
  let snap = await getDoc(ref);
  if (!snap.exists()) {
    // Start the account-age clock. The display name is only set when the reader chooses one.
    try {
      await setDoc(ref, { createdAt: serverTimestamp() });
    } catch (err) {
      // Another tab or the sign-up flow created it first.
      if (err?.code !== "permission-denied") throw err;
    }
    snap = await getDoc(ref);
  }
  const data = snap.exists() ? snap.data() : {};
  const name = typeof data.displayName === "string" ? data.displayName : "";
  profileName = name;
  if (data.banned === true) {
    return {
      ok: false,
      banned: true,
      error: "This account cannot post comments. Contact the site maintainers if you think that is a mistake.",
    };
  }
  if (!name) return { ok: false, needsName: true, error: NEEDS_NAME_MESSAGE };
  const error = displayNameError(name);
  if (error) return { ok: false, needsName: true, error };
  return { ok: true, name };
}

async function saveDisplayName(db, uid, name) {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await updateDoc(ref, { displayName: name });
  } else {
    try {
      await setDoc(ref, { createdAt: serverTimestamp(), displayName: name });
    } catch (err) {
      // Lost a race with ensureUserDoc creating the profile.
      if (err?.code !== "permission-denied") throw err;
      await updateDoc(ref, { displayName: name });
    }
  }
  profileName = name;
}

function signedInLabel(user) {
  return profileName || user?.email || "your account";
}

function passwordPolicyError(password) {
  const pw = String(password || "");
  if (pw.length < 8) return "Password must be at least 8 characters.";
  if (!/[a-z]/.test(pw)) return "Password must include a lowercase letter.";
  if (!/[A-Z]/.test(pw)) return "Password must include an uppercase letter.";
  if (!/[0-9]/.test(pw)) return "Password must include a number.";
  if (!/[^A-Za-z0-9]/.test(pw)) return "Password must include a special character.";
  return "";
}

async function checkIsAdmin(db, uid) {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() && snap.data().admin === true;
}

// Set when the removed-placeholder index is not deployed yet, so later posts
// in this visit do not repeat a failing query.
let skipRemovedQuery = false;

function newCommentStreams(db, postSlug, isAdminUser) {
  if (isAdminUser) {
    return [commentStream("admin", (cursor) => pagedQuery(db, [
      where("postSlug", "==", postSlug),
    ], cursor))];
  }
  const streams = [
    commentStream("approved", (cursor) => pagedQuery(db, [
      where("postSlug", "==", postSlug),
      where("status", "==", "approved"),
    ], cursor)),
  ];
  if (!skipRemovedQuery) {
    streams.push(commentStream("removed", (cursor) => pagedQuery(db, [
      where("postSlug", "==", postSlug),
      where("status", "==", "removed"),
      where("body", "==", ""),
    ], cursor)));
  }
  return streams;
}

function pagedQuery(db, filters, cursor) {
  return query(
    collection(db, "comments"),
    ...filters,
    orderBy("createdAt", "asc"),
    ...(cursor ? [startAfter(cursor)] : []),
    limit(PAGE_SIZE),
  );
}

function commentStream(name, build) {
  return { name, build, cursor: null, lastTime: -Infinity, hasMore: true };
}

// Every stream with more to fetch has returned all its comments up to this time.
function streamsBoundary(streams) {
  let boundary = Infinity;
  for (const stream of streams) {
    if (stream.hasMore && stream.lastTime < boundary) boundary = stream.lastTime;
  }
  return boundary;
}

// Next oldest page of the merged streams. A pooled comment is only shown once no
// stream could still return an older one, so the thread stays in order.
async function takeCommentPage(thread) {
  for (;;) {
    const boundary = streamsBoundary(thread.streams);
    const ready = thread.pool.filter((c) => commentTime(c) <= boundary).length;
    if (ready >= PAGE_SIZE || boundary === Infinity) break;

    const lagging = thread.streams.filter((stream) => stream.hasMore && stream.lastTime === boundary);
    const pulled = [];
    const failures = [];
    let anySuccess = false;
    await Promise.all(lagging.map(async (stream) => {
      try {
        const snap = await getDocs(stream.build(stream.cursor));
        anySuccess = true;
        if (snap.docs.length) {
          stream.cursor = snap.docs[snap.docs.length - 1];
          const last = normalizeComment(stream.cursor.id, stream.cursor.data());
          stream.lastTime = commentTime(last);
        }
        stream.hasMore = snap.docs.length === PAGE_SIZE;
        for (const d of snap.docs) pulled.push(normalizeComment(d.id, d.data()));
      } catch (err) {
        stream.hasMore = false;
        failures.push(err);
        if (stream.name === "removed" && err?.code === "failed-precondition") {
          skipRemovedQuery = true;
          console.warn("Removed-comment placeholders need a Firestore index. Deploy indexes, then reload.");
        } else {
          console.error(err);
        }
      }
    }));
    if (!anySuccess && failures.length && !thread.pool.length && !thread.shown.length) {
      throw failures[0];
    }
    const seen = new Set(thread.pool.map((c) => c.id).concat(thread.shown.map((c) => c.id)));
    thread.pool = sortOldestFirst(thread.pool.concat(pulled.filter((c) => !seen.has(c.id))));
  }
  const boundary = streamsBoundary(thread.streams);
  let count = 0;
  while (count < thread.pool.length && count < PAGE_SIZE && commentTime(thread.pool[count]) <= boundary) {
    count += 1;
  }
  const comments = thread.pool.splice(0, count);
  const hasMore = thread.pool.length > 0 || thread.streams.some((stream) => stream.hasMore);
  return { comments, hasMore };
}

function sortOldestFirst(list) {
  return list.sort((a, b) => {
    const at = a.createdAt ? a.createdAt.getTime() : 0;
    const bt = b.createdAt ? b.createdAt.getTime() : 0;
    return at - bt;
  });
}

async function loadOwn(db, postSlug, uid) {
  const q = query(
    collection(db, "comments"),
    where("postSlug", "==", postSlug),
    where("authorUid", "==", uid),
    orderBy("createdAt", "asc"),
    limit(100),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => normalizeComment(d.id, d.data()));
}

function normalizeComment(id, data) {
  const created = data.createdAt?.toDate?.() ?? null;
  return {
    id,
    authorUid: data.authorUid || "",
    authorName: data.authorName || "Anonymous",
    body: data.body || "",
    status: data.status || "pending",
    createdAt: created,
  };
}

function mergeComments(approved, own) {
  const byId = new Map();
  for (const c of approved) byId.set(c.id, c);
  for (const c of own) {
    if (!byId.has(c.id)) byId.set(c.id, c);
  }
  return Array.from(byId.values()).sort((a, b) => commentTime(a) - commentTime(b));
}

function commentTime(c) {
  return c?.createdAt ? c.createdAt.getTime() : 0;
}

// The loaded page is a contiguous oldest-first prefix of the public thread.
// Own comments newer than that prefix must not be inserted at the end, or they
// look like the next comments while older public ones are still unloaded.
function partitionOwnComments(shown, own, hasMore) {
  if (!hasMore) return { inWindow: own, later: [] };
  if (!shown.length) {
    return { inWindow: [], later: own.slice().sort((a, b) => commentTime(a) - commentTime(b)) };
  }
  let windowEnd = 0;
  for (const c of shown) {
    const t = commentTime(c);
    if (t > windowEnd) windowEnd = t;
  }
  const inWindow = [];
  const later = [];
  for (const c of own) {
    if (commentTime(c) <= windowEnd) inWindow.push(c);
    else later.push(c);
  }
  later.sort((a, b) => commentTime(a) - commentTime(b));
  return { inWindow, later };
}

function renderList(listEl, comments, currentUid, db, isAdminUser = false, ui = {}) {
  const laterOwn = ui.laterOwn || [];
  listEl.replaceChildren();
  if (!comments.length && !laterOwn.length) {
    const empty = document.createElement("p");
    empty.className = "comments-empty";
    empty.textContent = "No comments yet.";
    listEl.appendChild(empty);
  } else {
    for (const c of comments) {
      listEl.appendChild(commentElement(c, currentUid, db, isAdminUser, ui));
    }
  }
  if (ui.hasMore) {
    const more = document.createElement("div");
    more.className = "comments-more";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-secondary";
    btn.textContent = ui.loadingMore ? "Loading…" : "Load more comments";
    btn.disabled = !!ui.loadingMore;
    btn.addEventListener("click", () => ui.onLoadMore?.());
    more.appendChild(btn);
    listEl.appendChild(more);
  }
  if (laterOwn.length) {
    const note = document.createElement("p");
    note.className = "comments-later-note";
    note.textContent = "Your comments below come later in this thread. Load more to see them in order.";
    listEl.appendChild(note);
    for (const c of laterOwn) {
      listEl.appendChild(commentElement(c, currentUid, db, isAdminUser, ui));
    }
  }
}

function commentElement(c, currentUid, db, isAdminUser = false, ui = {}) {
  const article = document.createElement("article");
  article.className = "comment";
  article.dataset.commentId = c.id;
  article.dataset.status = c.status;
  if (currentUid) article.dataset.viewerUid = currentUid;

  if (c.status === "removed") {
    article.classList.add("comment-removed");
    const placeholder = document.createElement("p");
    placeholder.className = "comment-removed-placeholder";
    placeholder.textContent = "This comment has been removed";
    article.appendChild(placeholder);
    if (isAdminUser && db) {
      article.appendChild(adminActions(c, db, ui));
    }
    return article;
  }

  const meta = document.createElement("div");
  meta.className = "comment-meta";

  const name = document.createElement("span");
  name.className = "comment-author";
  name.textContent = c.authorName;
  meta.appendChild(name);

  if (c.createdAt) {
    const time = document.createElement("time");
    time.className = "comment-time";
    time.dateTime = c.createdAt.toISOString();
    time.textContent = formatDate(c.createdAt);
    meta.appendChild(time);
  }

  const showModBadge = isAdminUser || c.authorUid === currentUid;
  if (c.status === "pending" && showModBadge) {
    const badge = document.createElement("span");
    badge.className = "comment-badge comment-badge-pending";
    badge.textContent = "Awaiting review";
    meta.appendChild(badge);
  } else if (c.status === "rejected" && showModBadge) {
    const badge = document.createElement("span");
    badge.className = "comment-badge comment-badge-rejected";
    badge.textContent = "Not published";
    meta.appendChild(badge);
  } else if (c.status === "held" && showModBadge) {
    const badge = document.createElement("span");
    badge.className = "comment-badge comment-badge-held";
    badge.textContent = "Under review";
    meta.appendChild(badge);
  }

  if (currentUid && c.authorUid === currentUid && db && c.status !== "removed") {
    const del = document.createElement("button");
    del.type = "button";
    del.className = "comments-link-btn comment-delete";
    del.textContent = "Delete";
    const published = c.status === "approved";
    del.addEventListener("click", async () => {
      const prompt = published
        ? "Delete this comment? Readers will see a placeholder."
        : "Delete this comment? It has not been published, so it is removed completely.";
      if (!window.confirm(prompt)) return;
      try {
        clearStatus();
        if (!published) {
          await deleteDoc(doc(db, "comments", c.id));
          if (ui.onDeleted) ui.onDeleted(c.id);
          else article.remove();
          return;
        }
        // Soft-remove so a public placeholder remains (same as admin Remove).
        await updateDoc(doc(db, "comments", c.id), { status: "removed", body: "" });
        if (ui.onStatus) ui.onStatus(c.id, "removed", "");
        else {
          article.replaceWith(commentElement(
            { ...c, status: "removed", body: "" },
            currentUid,
            db,
            isAdminUser,
            ui
          ));
        }
      } catch (err) {
        showStatus(document.getElementById("comments"), err?.message || "Could not delete.", "error");
      }
    });
    meta.appendChild(del);
  }

  article.appendChild(meta);

  const body = document.createElement("div");
  body.className = "comment-body";
  body.innerHTML = renderCommentBody(c.body);
  article.appendChild(body);

  if (isAdminUser && db) {
    article.appendChild(adminActions(c, db, ui));
  }

  return article;
}

function adminActions(c, db, ui) {
  const actions = document.createElement("div");
  actions.className = "comment-admin-actions";

  const statuses = [
    { status: "approved", label: "Approve" },
    { status: "rejected", label: "Reject" },
    { status: "removed", label: "Remove" },
  ];

  for (const { status, label } of statuses) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-secondary comment-admin-btn";
    btn.textContent = label;
    btn.disabled = c.status === status;
    btn.addEventListener("click", async () => {
      if (status === "approved" && !(c.body && c.body.trim())) {
        showStatus(document.getElementById("comments"), "Cannot approve a comment with no text.", "error");
        return;
      }
      if (status === "removed" && !window.confirm("Remove this comment? The text is deleted and readers see a placeholder.")) {
        return;
      }
      const buttons = actions.querySelectorAll("button");
      buttons.forEach((b) => { b.disabled = true; });
      try {
        clearStatus();
        const payload = status === "removed" ? { status, body: "" } : { status };
        await updateDoc(doc(db, "comments", c.id), payload);
        const body = status === "removed" ? "" : c.body;
        if (ui.onStatus) ui.onStatus(c.id, status, body);
        showStatus(document.getElementById("comments"), `Comment marked ${status}.`, "info");
      } catch (err) {
        showStatus(document.getElementById("comments"), err?.message || "Could not update comment.", "error");
        buttons.forEach((b, i) => {
          b.disabled = statuses[i].status === c.status;
        });
      }
    });
    actions.appendChild(btn);
  }

  return actions;
}

const commentMarked = (() => {
  const renderer = new Renderer();
  // Strip disallowed constructs; keep readable fallbacks where useful.
  renderer.html = () => "";
  renderer.image = () => "";
  // Headings and tables become plain paragraphs so their text is not lost.
  renderer.heading = function heading({ tokens }) {
    return `<p>${this.parser.parseInline(tokens)}</p>\n`;
  };
  renderer.table = function table(token) {
    const rows = [token.header, ...token.rows];
    return rows
      .map((row) => `<p>${row.map((cell) => this.parser.parseInline(cell.tokens)).join(" | ")}</p>\n`)
      .join("");
  };
  renderer.hr = () => "";

  marked.setOptions({
    gfm: true,
    breaks: true,
    renderer,
  });

  // Force safe link attributes after sanitize.
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName !== "A") return;
    const href = node.getAttribute("href") || "";
    if (!/^https?:\/\//i.test(href)) {
      node.removeAttribute("href");
    }
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "nofollow ugc noopener noreferrer");
  });

  return marked;
})();

/**
 * Insert or wrap Markdown around the current textarea selection.
 */
function applyMarkdownAction(textarea, action) {
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? 0;
  const value = textarea.value;
  const selected = value.slice(start, end);
  let insert = "";
  let cursorStart = start;
  let cursorEnd = end;

  switch (action) {
    case "bold": {
      const inner = selected || "bold text";
      insert = `**${inner}**`;
      cursorStart = start + 2;
      cursorEnd = cursorStart + inner.length;
      break;
    }
    case "italic": {
      const inner = selected || "italic text";
      insert = `*${inner}*`;
      cursorStart = start + 1;
      cursorEnd = cursorStart + inner.length;
      break;
    }
    case "code": {
      const inner = selected || "code";
      insert = `\`${inner}\``;
      cursorStart = start + 1;
      cursorEnd = cursorStart + inner.length;
      break;
    }
    case "link": {
      const label = selected || "link text";
      insert = `[${label}](https://)`;
      cursorStart = start + label.length + 3;
      cursorEnd = cursorStart + 8; // select https://
      break;
    }
    case "ul": {
      const lines = (selected || "list item").split("\n");
      insert = lines.map((line) => `- ${line.replace(/^[-*]\s+/, "")}`).join("\n");
      if (start > 0 && value[start - 1] !== "\n") {
        insert = `\n${insert}`;
        cursorStart = start + 1 + 2;
      } else {
        cursorStart = start + 2;
      }
      cursorEnd = start + insert.length;
      break;
    }
    case "quote": {
      const lines = (selected || "quote").split("\n");
      insert = lines.map((line) => `> ${line.replace(/^>\s+/, "")}`).join("\n");
      if (start > 0 && value[start - 1] !== "\n") {
        insert = `\n${insert}`;
        cursorStart = start + 1 + 2;
      } else {
        cursorStart = start + 2;
      }
      cursorEnd = start + insert.length;
      break;
    }
    default:
      return;
  }

  const next = value.slice(0, start) + insert + value.slice(end);
  if (next.length > BODY_MAX) return;
  textarea.value = next;
  textarea.setSelectionRange(cursorStart, cursorEnd);
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * Limited Markdown → sanitized HTML. Safe for innerHTML.
 */
function renderCommentBody(text) {
  const raw = String(text || "");
  if (!raw.trim()) return "";
  const html = commentMarked.parse(raw, { async: false });
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "p", "br", "strong", "b", "em", "i",
      "ul", "ol", "li",
      "a", "code", "pre", "blockquote",
    ],
    ALLOWED_ATTR: ["href", "title", "rel", "target"],
    ALLOW_DATA_ATTR: false,
  });
}

function normalizeDisplayName(raw) {
  return String(raw || "")
    .normalize("NFKC")
    // Zero-width / bidi / soft hyphen lookalike helpers
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g, "")
    .trim()
    .slice(0, NAME_MAX)
    .trim();
}

// Keep in step with reservedDisplayName() in firestore.rules.
function reservedDisplayName(name) {
  const squashed = name.toLowerCase().replace(/[ ._-]/g, "");
  return /(admin|moderator|cmpbranch)/.test(squashed)
    || /^(the)?(mod|mods|editor|cmp|staff)[0-9]*$/.test(squashed);
}

function displayNameError(name) {
  const normalized = normalizeDisplayName(name);
  if (!normalized || normalized.length < 1 || normalized.length > NAME_MAX) {
    return `Display name must be 1–${NAME_MAX} characters.`;
  }
  if (!/^\S(.*\S)?$/.test(normalized)) {
    return "Display name cannot start or end with a space.";
  }
  // ASCII letters/digits and a few separators only — blocks homoglyph impersonation of staff names.
  if (!/^[A-Za-z0-9]+(?:[ ._-]*[A-Za-z0-9]+)*$/.test(normalized)) {
    return "Display names may use letters, numbers, spaces, and . _ - only.";
  }
  if (reservedDisplayName(normalized)) {
    return "That display name is reserved. Choose another.";
  }
  return "";
}

function formatDate(d) {
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function showStatus(rootEl, message, kind) {
  const el = document.getElementById("comments-status");
  if (!el) return;
  el.hidden = false;
  el.className = `comments-status comments-status-${kind || "info"}`;
  el.textContent = message;
}

function clearStatus() {
  const el = document.getElementById("comments-status");
  if (!el) return;
  el.hidden = true;
  el.textContent = "";
}

function authErrorMessage(err) {
  const code = err?.code || "";
  if (code === "auth/popup-closed-by-user") return "Sign-in popup was closed.";
  // Avoid leaking whether an email is registered.
  if (
    code === "auth/email-already-in-use"
    || code === "auth/wrong-password"
    || code === "auth/invalid-credential"
    || code === "auth/user-not-found"
    || code === "auth/invalid-email"
  ) {
    return "Could not sign in with that email and password. Check the details, or create an account.";
  }
  if (code === "auth/weak-password") {
    return "Password must be at least 8 characters and include upper and lower case letters, a number, and a special character.";
  }
  if (code === "auth/too-many-requests") return "Too many attempts. Try again later.";
  if (code === "auth/requires-recent-login") return "For security, confirm your password (or Google sign-in) and try again.";
  if (code === "auth/missing-email") return "Enter your email address first.";
  return "Sign-in failed. Try again.";
}

function commentErrorMessage(err) {
  if (err?.code === "quota/hour" || err?.code === "quota/day") return err.message;
  const code = err?.code || "";
  if (code === "permission-denied") {
    return "Could not post. Check that your email is verified and your account is at least 10 minutes old, or that you have not hit the rate limit.";
  }
  return err?.message || "Could not post comment.";
}
