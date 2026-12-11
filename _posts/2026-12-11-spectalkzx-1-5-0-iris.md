---
layout: post
title: "SpecTalkZX 1.5.0 Iris Adds Split View and Mention Inbox"
date: 2026-12-11 16:56:00 +0000
summary: "Spectrum IRC client update adds side-by-side conversations, blinking mention inbox, faster 64-column chat, separate Classic 48K and 128K builds, Alto theme, and more guide languages."
tags: [software, tools]
source_url: "https://github.com/IgnacioMonge/spectalkzx/releases/tag/v1.5.0"
source_name: "GitHub"
image: "/assets/images/posts/spectalkzx.png"
image_alt: "SpecTalkZX 1.5.0 Iris split view showing two IRC conversations side by side"
image_credit: "Image: IgnacioMonge (via GitHub)"
---

SpecTalkZX 1.5.0, codenamed "Iris," updates IgnacioMonge's ZX Spectrum IRC client with split view, a mention inbox, faster 64-column drawing, and separate Classic builds for 48K and 128K machines.

With two windows open, Caps Shift + 4 or `!split` shows both conversations side by side, each pane scrolling independently. Caps Shift + 3 switches which pane receives typing while keeping the draft. A blinking envelope signals channel mentions; `!inbox` lists recent mentions, and pressing a channel's window number jumps back into that conversation. Server and network-service notices collect in window 0, with a `+` marking unread activity.

Iris draws 64-column chat faster and keeps up better as the screen scrolls in busy channels. Classic now ships as separate Classic 48K and Classic 128K builds; files from the two builds cannot be mixed. On the Spectrum Next, ten modules execute from MMU pages, up from eight in the previous Triton release.

A new Alto theme pairs a striped header with a monochrome chat display, and a second chat font can be selected with `!font bow` or returned to the original with `!font spectalk`. The user guide is now also available in French, German, Simplified Chinese, Japanese, and Polish.

Packages cover Classic 48K with divMMC, Classic 128K/+2/+2A/+3 with divMMC, native Spectrum Next, and Spectranext cartridge loading. Existing configuration and bookmarks are kept. The release is on GitHub.
