# Contributing to Rubber Keys — ZX Spectrum News

Thank you for contributing to the ZX Spectrum community news site! This guide explains how to submit articles and what to expect during the review process.

## Suggesting News (no Git needed)

The easiest way to contribute is to [open a news suggestion issue](https://github.com/Rubber-Keys/News/issues/new?template=news-suggestion.yml). Describe the news and link to the source, and we'll write the article. Suggestion issues are titled `[News]: ...` and labelled `news-suggestion`.

To report a mistake in a published article, [open a correction issue](https://github.com/Rubber-Keys/News/issues/new?template=correction.yml) (titled `[Correction]: ...`, labelled `correction`).

When a pull request writes up a suggestion or fixes a correction, include `Closes #<issue number>` in the PR description so the issue closes when it merges.

The rest of this guide is for people who want to write and submit articles themselves via pull request.

## How to Contribute

### Types of Contributions Welcome

- **News articles** about ZX Spectrum software, games, hardware, events, or community developments
- **Game releases** or updates for the Spectrum and Spectrum Next
- **Hardware announcements** such as the Spectrum Next, clones, and peripherals
- **Event coverage** for shows, meetups, or online gatherings
- **Emulator updates** and new releases
- **Magazine and documentation** releases
- **Corrections** to existing articles (via issue or PR)
- **Site improvements** (bug fixes, styling, features)

### What We Don't Accept

- Opinion pieces or editorials (this is a news site)
- Unverified rumors or speculation
- Commercial advertising disguised as news
- Off-topic content unrelated to the ZX Spectrum
- Duplicate articles already covered

## Submission Process

### 1. Prepare Your Article

Create a new Markdown file following the naming convention:

```
YYYY-MM-DD-article-title.md
```

Example: `2026-12-10-new-spectrum-game-released.md`

### 2. Format Your Article

Use this template:

```markdown
---
layout: post
title: "Your Article Title Here"
date: 2026-12-10 14:30:00 +0000
summary: "A one-sentence summary that will appear on the homepage."
tags: [relevant, tags, here]
source_url: "https://example.com/original-announcement"
source_name: "Example Site Name"
---

Write your article content here in Markdown.

## Headings Work

You can use standard Markdown formatting:

- Lists
- **Bold** and *italic* text
- [Links](https://example.com)
- Code blocks

Remember to credit sources if you're sharing news from elsewhere.
```

### 3. Fork and Create a Branch

```bash
# Fork the repository on GitHub, then:
git clone https://github.com/YOUR-USERNAME/News.git
cd News
git checkout -b add-article-descriptive-name

# Add your article file to _posts/
# Then:
git add _posts/2026-12-10-your-article.md
git commit -m "Add article: Your Article Title"
git push origin add-article-descriptive-name
```

### 4. Open a Pull Request

1. Go to the main repository: https://github.com/Rubber-Keys/News
2. Click **"Pull requests"** → **"New pull request"**
3. Click **"compare across forks"**
4. Select your fork and branch
5. Fill in the PR template:
   - **Title**: "Add article: [Article Title]"
   - **Description**: Briefly explain the article and its source
6. Submit the PR

### 5. Review Process

**What happens next:**

1. **Automated checks**: Jekyll will attempt to build the site with your article
2. **Maintainer review**: A maintainer will review your article for:
   - Accuracy and verifiability
   - Proper formatting and front matter
   - Appropriate sourcing and credits
   - Relevance to ZX Spectrum community
3. **Feedback**: You may be asked to make revisions
4. **Merge**: Once approved, your PR is merged to `main`
5. **Deployment**: GitHub Pages automatically rebuilds and deploys (1-2 minutes)

**Review timeline:** Most articles are reviewed within 48 hours.

## Article Guidelines

### Front Matter Requirements

| Field | Required? | Notes |
|-------|-----------|-------|
| `layout` | **Yes** | Always `post` |
| `title` | **Yes** | Clear, descriptive headline |
| `date` | **Yes** | Use article's original publication date when applicable |
| `summary` | **Strongly recommended** | 1-2 sentences for homepage preview |
| `tags` | Optional | Use existing tags when possible: `games`, `software`, `hardware`, `emulators`, `community`, `events`, `magazines` |
| `source_url` | When sharing news | Link to original announcement/article |
| `source_name` | When sharing news | Name of the source site |
| `image` | Optional | Path to an image used in the article, used for social share previews |
| `image_alt` | With `image` | Short description of the share image |
| `updated` | Corrections only | Date of a published correction, `YYYY-MM-DD`. Do not change `date`. Shows a small "Updated …" badge on the article and home-page cards |
| `update_note` | With `updated` | Short factual explanation. The post layout shows it as an italic "Update (D Mon YYYY): …" line |

When correcting a published article, keep the original `date`. Set `updated` (and usually `update_note`) instead of re-dating the post.

### Content Best Practices

#### DO:
- ✅ Verify facts before submitting
- ✅ Credit original sources with `source_url` and `source_name`
- ✅ Write in clear, neutral language
- ✅ Use proper Markdown formatting
- ✅ Check spelling and grammar
- ✅ Include relevant links
- ✅ Focus on factual information

#### DON'T:
- ❌ Copy entire articles verbatim (summarize and link instead)
- ❌ Add opinion or commentary (stick to facts)
- ❌ Use clickbait headlines
- ❌ Submit rumors or unverified information
- ❌ Forget to credit sources
- ❌ Include excessive formatting or styling

### Date Format

Always use this format for the `date` field:

```yaml
date: 2026-12-10 14:30:00 +0000
```

- **Date**: YYYY-MM-DD
- **Time**: HH:MM:SS (24-hour format)
- **Timezone**: +0000 (UTC) — convert if necessary

### Tags

Prefer existing tags to keep the site organized:

- `games` — New game releases, updates, or ports
- `software` — Software releases, updates, apps
- `hardware` — Hardware announcements, devices, Spectrum Next
- `emulators` — Emulator updates and releases
- `community` — Community news, discussions, forums
- `events` — Meetups, conferences, shows
- `magazines` — Magazine releases and documentation
- `development` — Development tools, libraries

New tags are acceptable if none of the above fit.

Each home page card shows a small icon chosen from the article's tags, using `_data/tag_icons.yml`. Area tags (such as `games`, `emulators`, `magazines`, `development`, `community`, `events`) take priority; if an article has none, it falls back to `software` or `hardware`. To give a new tag an icon, add a `<symbol id="tag-icon-NAME">` to `_includes/tag-icons.svg` and map the tag to `NAME` under `areas` (or `fallback`) in `_data/tag_icons.yml`.

## Code Contributions

Contributing site improvements? Great! Follow these guidelines:

### Setting Up Locally

```bash
git clone https://github.com/Rubber-Keys/News.git
cd News

# Install Jekyll (requires Ruby)
gem install jekyll bundler
bundle install

# Serve locally
bundle exec jekyll serve

# Visit: http://localhost:4000/News/
```

### Making Changes

1. Create a descriptive branch: `git checkout -b fix-mobile-nav`
2. Make your changes
3. Test locally with `bundle exec jekyll serve`
4. Commit with clear messages: `git commit -m "Fix mobile navigation menu"`
5. Push and open a PR

### Code Style

- **HTML/CSS**: Use clean, semantic HTML; keep CSS organized
- **Markdown**: Follow standard Markdown conventions
- **Jekyll**: Use Jekyll best practices and built-in features
- **Comments**: Comment complex logic; avoid obvious comments

## Questions?

- **Not sure if your article fits?** Open an issue to discuss first
- **Need help with Markdown?** See [Markdown Guide](https://www.markdownguide.org/)
- **Technical issues?** Open an issue with details

## Code of Conduct

Be respectful and constructive. This is a community resource:

- Be welcoming to newcomers
- Assume good faith
- Accept constructive feedback gracefully
- Focus on facts, not opinions
- Help maintain a positive community space

## License Note

By contributing, you agree that:

- Article content may be attributed to you or the original source
- Site code/templates contributions are freely usable by this project
- You have the right to share any content you submit

---

Thank you for helping build a valuable resource for the ZX Spectrum community!
