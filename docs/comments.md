# Comment System Documentation

The Rubber Keys site uses Firebase Authentication and Firestore for post comments. This document explains how to set up and manage the comment system.

## Overview

- **Authentication**: Firebase Auth with email/password and Google sign-in
- **Database**: Cloud Firestore for storing comments and user profiles
- **Moderation**: Manual moderation via admin tools (requires setup)
- **Security**: Firestore security rules enforce quotas, verification, and moderation workflow

## Setup

See the main [README.md](../README.md) for detailed Firebase setup instructions including:

1. Creating a Firebase project
2. Enabling Authentication methods
3. Creating a Firestore database
4. Deploying security rules and indexes
5. Configuring the site with Firebase credentials

## Comment Workflow

1. **User signs in** via email/password or Google
2. **User sets display name** (validated against reserved names)
3. **User posts comment** (max 2000 characters, Markdown supported)
4. **Comment enters pending state** for moderation
5. **Admin approves, holds, or rejects** the comment
6. **Approved comments appear publicly** on the article page

## Moderation

Moderation tools are located in `tools/moderate-comments/`. Requires Firebase Admin SDK credentials.

```bash
# List pending comments
npm run moderate:list

# Apply moderation decisions
npm run moderate:apply
```

See `tools/moderate-comments/README.md` for detailed instructions.

## Security Rules

The `firestore.rules` file enforces:

- **Email verification required** to post
- **10-minute account age minimum** before first comment
- **Rate limits**: 5 comments/hour, 20 comments/day per user
- **Display name validation**: No admin/staff impersonation
- **Status workflow**: pending → approved/rejected/held
- **Soft deletion**: Removed comments keep placeholder, text is cleared

### Deploying Firestore Rules

**⚠️ IMPORTANT: Always use the safe deployment script with explicit --project:**

```bash
# Deploy rules and indexes
tools/deploy-firestore.sh --project rubber-keys

# Deploy only rules
tools/deploy-firestore.sh --project rubber-keys --only rules

# Deploy only indexes
tools/deploy-firestore.sh --project rubber-keys --only indexes

# Skip confirmation prompt (use with caution)
tools/deploy-firestore.sh --project rubber-keys --yes
```

**Never use `firebase deploy` without explicit `--project` flag.** The safe deployment script (`tools/deploy-firestore.sh`) prevents accidental deployment to the wrong Firebase project. It requires:
- Explicit `--project` argument (never reads from `firebase use`, `.firebaserc`, or saved settings)
- Confirmation by typing the project ID exactly
- Dry-run validation before actual deployment
- Verification of deployment output

## Disabling Comments

Comments can be disabled in two ways:

1. **Build-time**: Set `comments_enabled: false` in `_config.yml` (requires rebuild/redeploy)
2. **Runtime**: Set `siteConfig/comments.enabled = false` in Firestore (immediate, no rebuild needed)

## App Check (Optional but Recommended)

Firebase App Check with reCAPTCHA Enterprise helps prevent abuse. Configure in Firebase Console and add the site key to `_config.yml` under `firebase.appCheckSiteKey`.

## Troubleshooting

**Comments not loading?**
- Check that Firebase credentials in `_config.yml` are correct
- Verify Firestore rules and indexes are deployed
- Check browser console for errors

**Users can't post comments?**
- Ensure email verification is enabled in Firebase Auth settings
- Check that the user's email is verified
- Verify the account is at least 10 minutes old
- Check rate limits haven't been exceeded

**Moderation tools not working?**
- Ensure Firebase Admin SDK credentials are configured
- Verify the admin user has `admin: true` set in `users/{uid}` document
- Check Firebase project permissions

For more help, open an issue on [GitHub](https://github.com/Rubber-Keys/News/issues).
