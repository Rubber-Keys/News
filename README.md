# Rubber Keys — ZX Spectrum News

A community news site for the ZX Spectrum, built with Jekyll and hosted on GitHub Pages.

**Repository:** https://github.com/Rubber-Keys/News

## About

This site curates news and updates from the ZX Spectrum community, including:
- New game releases and software updates
- Hardware announcements (Spectrum Next, clones, peripherals)
- Community shows and events
- Emulator updates
- Magazines and documentation
- Development tools and projects

All articles credit their original sources and are community-contributed via pull requests.

## Getting Started (For Site Administrators)

### Enable GitHub Pages

1. Go to **Settings** → **Pages** in this repository
2. Under "Build and deployment" → "Source", select **Deploy from a branch**
3. Select branch: **main** and folder: **/ (root)**
4. Click **Save**

GitHub will automatically build and deploy the site when changes are pushed to the main branch. The site typically takes 1-2 minutes to build and deploy.

### Local Development (Optional)

To preview the site locally before pushing:

```bash
# Install Ruby and Bundler if you haven't already
# Then install Jekyll:
gem install jekyll bundler

# Install dependencies:
bundle install

# Serve the site locally:
bundle exec jekyll serve

# Or if you installed Jekyll globally:
jekyll serve
```

Visit `http://localhost:4000/News/` in your browser to preview.

### Firebase Setup (Required for Comments)

The comment system uses Firebase Authentication and Firestore. The Firebase project **rubber-keys** has been created and web credentials are configured in `_config.yml`.

**What's already configured:** ✅
- Firebase project created (`rubber-keys`)
- Web app credentials added to `_config.yml`
- Firestore rules and indexes files ready to deploy

**What still needs to be done:**

#### 1. Enable Authentication Providers

1. Go to [Firebase Console](https://console.firebase.google.com/) → **rubber-keys** project
2. Navigate to **Authentication** in the sidebar
3. Click **Get started** (if first time)
4. Under **Sign-in method** tab, enable:
   - **Email/Password** (enable it)
   - **Google** (enable it and configure)

#### 2. Create Firestore Database

1. Go to **Firestore Database** in the sidebar
2. Click **Create database**
3. Choose **Start in production mode** (we'll deploy rules next)
4. Select a location (choose one close to your expected users, e.g., `us-central`)
5. Click **Enable**

#### 3. Deploy Firestore Rules and Indexes

The repository includes `firestore.rules` and `firestore.indexes.json` files for the comment system.

**⚠️ IMPORTANT: Always use the safe deployment script with explicit --project flag:**

```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Login to Firebase
firebase login

# Deploy using the safe script (ALWAYS pass --project explicitly)
tools/deploy-firestore.sh --project rubber-keys

# Or deploy only rules or indexes
tools/deploy-firestore.sh --project rubber-keys --only rules
tools/deploy-firestore.sh --project rubber-keys --only indexes
```

**Never use `firebase deploy --only firestore` without explicit `--project` flag.** The safe script prevents accidental deployment to the wrong project by:
- Requiring explicit `--project` argument (never uses `firebase use` or `.firebaserc`)
- Verifying the target project before deploying
- Running a dry-run first
- Requiring confirmation (type the project ID exactly)
- Validating the deployment output

**OR** manually copy the rules:

1. Go to **Firestore Database** → **Rules** tab
2. Copy the content from `firestore.rules` file
3. Click **Publish**

4. Go to **Firestore Database** → **Indexes** tab
5. Add composite indexes as specified in `firestore.indexes.json`

#### 4. Optional: Set Up App Check (Recommended for Production)

App Check helps protect your Firebase resources from abuse. 

1. Go to **App Check** in Firebase Console
2. Register your web app
3. Choose **reCAPTCHA Enterprise** as the provider
4. Create a site key in [Google Cloud Fraud Detection](https://console.cloud.google.com/security/recaptcha)
5. Add the site key to `_config.yml` under `appCheckSiteKey`

For more details, see `docs/comments.md`.

#### 5. GitHub Actions Secret for Automated Deployments (Optional)

If you want to deploy Firestore rules automatically via GitHub Actions, you'll need to set up a service account:

1. Go to Firebase Console → **Project settings** → **Service accounts**
2. Click **Generate new private key**
3. Save the JSON file securely
4. In your GitHub repository, go to **Settings** → **Secrets and variables** → **Actions**
5. Add a new secret named `FIREBASE_SERVICE_ACCOUNT` with the entire JSON content

The workflow will use this to deploy rules automatically when they change.

### Analytics (Optional)

To add visitor counting with GoatCounter:

1. Sign up at [goatcounter.com](https://www.goatcounter.com/)
2. Get your counter URL (e.g., `https://your-site.goatcounter.com/count`)
3. Add it to `_config.yml`:

```yaml
goatcounter: "https://your-site.goatcounter.com/count"
```

### Seasonal decorations

Set `season_override` in `_config.yml` to a season id (for example `"christmas"`) to force that look on while previewing. Clear it to `""` before merging so the live site follows the date windows in `_data/seasons.yml`.

### Comments

Post comments use Firebase Auth + Firestore on the free Spark plan, with moderation run by site administrators. The comment UI is included when `comments_enabled` is true in `_config.yml`. Firestore `siteConfig/comments` can turn commenting off immediately, without a new deploy.

Readers sign in and set a display name. Each comment uses that profile name (reserved names such as Admin are rejected). Comments are held for moderation. A post shows the oldest 20 public comments, with **Load more comments** for newer ones. Quotas, the 10-minute account wait, and verified email are enforced in security rules. Removing a comment deletes its text and leaves a placeholder.

See [docs/comments.md](docs/comments.md) for console setup, App Check, rules, and moderation.

## Adding a News Article

### Quick Start

1. **Fork this repository** (or create a new branch if you have write access)
2. **Create a new Markdown file** in the `_posts/` directory
3. **Name it** using the format: `YYYY-MM-DD-article-title.md`
   - Example: `2026-12-10-new-spectrum-game-released.md`
4. **Add front matter** and content (see below)
5. **Submit a pull request** with your article
6. **Wait for review** — a maintainer will review and merge

### Article Format

Each article is a Markdown file with YAML front matter at the top. Here's the structure:

```markdown
---
layout: post
title: "Your Article Title"
date: 2026-12-10 14:30:00 +0000
summary: "A brief one-sentence summary of the article."
tags: [games, hardware, community, events]
source_url: "https://example.com/original-article"
source_name: "Original Website Name"
---

Your article content goes here in Markdown format.

## You Can Use Headings

- And lists
- Like this

Links work too: [World of Spectrum](https://worldofspectrum.org/)
```

### Front Matter Fields

| Field | Required | Description |
|-------|----------|-------------|
| `layout` | Yes | Always set to `post` |
| `title` | Yes | The article headline |
| `date` | Yes | Publication date in `YYYY-MM-DD HH:MM:SS +0000` format |
| `summary` | Recommended | A brief summary (shows on the homepage) |
| `tags` | Optional | List of tags like `[games, community]` |
| `source_url` | When applicable | Link to the original article/announcement |
| `source_name` | When applicable | Name of the source website |
| `image` | Optional | Image path for social share previews |
| `image_alt` | With `image` | Short description of the share image |
| `updated` | Corrections only | Correction date (`YYYY-MM-DD`). Do not change `date`. Shows an "Updated …" badge |
| `update_note` | With `updated` | Short explanation shown as an italic update line on the article |

### Content Guidelines

- **Credit sources**: If you're sharing news from another site, always include `source_url` and `source_name`
- **Be accurate**: Verify information before submitting
- **Stay on topic**: Focus on ZX Spectrum-related news
- **Write clearly**: Use clear, community-friendly language
- **No opinions**: This is a news aggregation site, not an editorial platform

## Pull Request Workflow

All articles are reviewed before publication:

1. **Submit your PR** with the new article
2. **Maintainer reviews** for accuracy, formatting, and appropriateness
3. **Revisions if needed** — you may be asked to make changes
4. **Merge** — once approved, the PR is merged to `main`
5. **Automatic deployment** — GitHub Pages rebuilds the site automatically (1-2 minutes)

See [CONTRIBUTING.md](CONTRIBUTING.md) for more detailed contribution guidelines.

## File Structure

```
News/
├── _config.yml           # Jekyll configuration
├── _layouts/             # HTML templates
│   ├── default.html      # Base layout
│   └── post.html         # Article layout
├── _includes/            # Reusable HTML components
│   ├── seo.html          # SEO meta tags
│   ├── season.html       # Season detection
│   ├── season-decor.html # Seasonal decorations
│   ├── updated-badge.html# Update badge
│   └── tag-icons.svg     # Tag icons
├── _data/                # Data files
│   ├── seasons.yml       # Seasonal decoration config
│   └── tag_icons.yml     # Tag to icon mapping
├── _posts/               # News articles (Markdown files)
│   └── YYYY-MM-DD-title.md
├── assets/
│   ├── css/
│   │   ├── style.css     # Main site styling (Spectrum theme)
│   │   └── seasons.css   # Seasonal styling
│   ├── images/           # Article images
│   └── seasons/          # Seasonal decoration SVGs
├── docs/
│   └── comments.md       # Comment system documentation
├── tools/                # Admin tools
│   ├── firestore-rules-tests/  # Firestore rules tests
│   └── moderate-comments/      # Comment moderation scripts
├── index.html            # Homepage (lists articles)
├── about.md              # About page
├── README.md             # This file
├── CONTRIBUTING.md       # Contribution guidelines
├── firebase.json         # Firebase configuration
├── firestore.rules       # Firestore security rules
├── firestore.indexes.json# Firestore indexes
├── .firebaserc           # Firebase project config
├── package.json          # Node dependencies (for Firebase tools)
└── robots.txt            # Search engine directives
```

## Technology

- **Jekyll**: Static site generator (GitHub Pages native support)
- **Markdown**: Article format with YAML front matter
- **GitHub Pages**: Free hosting, automatic builds from `main` branch
- **No custom Actions required**: Jekyll is built-in to GitHub Pages
- **Comments (optional)**: Firebase Auth + Firestore + moderation — see [docs/comments.md](docs/comments.md)
- **Design**: ZX Spectrum-inspired with rainbow stripe, bright colors, and retro aesthetic

## Maintenance

### Common Tasks

**Adding a new tag:** Just use it in an article's front matter. Tags are automatically collected from articles.

**Changing the site title or description:** Edit `_config.yml`

**Updating styles:** Edit `assets/css/style.css`

**Modifying layouts:** Edit files in `_layouts/`

## Support

- **Questions?** Open an issue in this repository
- **Found a bug?** Open an issue with details
- **Want to contribute?** See [CONTRIBUTING.md](CONTRIBUTING.md)

## License

Articles remain under their original licenses. Site code and templates are available for reuse by the ZX Spectrum community.

---

Maintained by the [Rubber Keys](https://github.com/Rubber-Keys) community
