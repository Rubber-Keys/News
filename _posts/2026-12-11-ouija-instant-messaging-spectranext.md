---
layout: post
title: "OUIJA! 1.0.0 Brings Instant Messaging to the ZX Spectrum"
date: 2026-12-11 16:52:00 +0000
summary: "First public release of IgnacioMonge's Spectranext messaging app with lobby presence, peer-to-peer chats, friends and blocks, and no encryption between peers."
tags: [software, tools]
source_url: "https://github.com/IgnacioMonge/ouija/releases/tag/v1.0.0"
source_name: "GitHub"
image: "/assets/images/posts/ouija.png"
image_alt: "OUIJA! 1.0.0 chat screen showing a conversation and live contacts list"
image_credit: "Image: IgnacioMonge (via GitHub)"
---

The first public release of *OUIJA!* brings instant messaging to the ZX Spectrum over a Spectranext cartridge, with a lobby, live presence, and private peer-to-peer chats and no account or self-hosted server required.

Version 1.0.0 by IgnacioMonge runs on a ZX Spectrum 48K, 128K, +2 or +3 with a Spectranext cartridge on Wi-Fi and firmware that provides a MATCH identity. From the Spectranext menu, Load Resource URL can run the program straight from the web or install it into the cartridge's own storage; a TAP is also available for manual loading.

The lobby shows up to 128 contacts, grouped and updated live, with online, away, and busy indicated by shape as well as colour. A chat starts only when both sides agree; requests wait up to a minute and always receive an answer. Up to twelve chats of 128 lines each keep history in the cartridge's memory, restoring draft and reading position, with delivery status shown for each message. Up to 32 friends and 32 blocked contacts can be saved on the cartridge.

Configuration covers time zone, startup presence, filter, theme, sounds, and an optional start-up logo. The release notes state there is no encryption between peers and no verified identity: MATCH routes connections but does not authenticate.

*OUIJA!* is released under GPL-2.0-only and is available from the project's GitHub release page.
