# Comment Moderation Tool

A Node.js script to moderate post comments stored in Firestore.

## Setup

1. **Firebase Admin SDK credentials**: Download a service account key JSON file from Firebase Console → Project Settings → Service Accounts
2. **Set environment variable**: `export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account-key.json"`
3. **Install dependencies**: `npm install`

## Usage

### List Pending Comments

```bash
npm run moderate:list
```

Shows all comments awaiting moderation with their content and metadata.

### Apply Moderation Decisions

```bash
npm run moderate:apply
```

Interactively approve, reject, or hold each pending comment.

## Moderation Actions

- **Approve**: Makes the comment publicly visible on the article page
- **Reject**: Hides the comment from public view (author can still see it)
- **Hold**: Keeps the comment in moderation for later review
- **Remove**: Clears the comment text and shows "This comment has been removed" placeholder

## Admin Users

To grant admin privileges to a user:

1. Get their Firebase user ID (UID)
2. In Firestore, create or update document `users/{uid}`
3. Set field `admin: true`

Admin users can see all comments regardless of status and can perform all moderation actions.

## Security Notes

- Service account credentials grant full access to your Firebase project
- Never commit service account keys to version control
- Store credentials securely and restrict access
- Use GitHub Secrets for automated deployments

## Automated Moderation

For automated moderation using AI, see the source repository's implementation. This requires:

- Grok API access or similar AI service
- Additional scripts to analyze comment text
- Firestore writes to update comment status

Automated moderation should always allow manual review and override.
