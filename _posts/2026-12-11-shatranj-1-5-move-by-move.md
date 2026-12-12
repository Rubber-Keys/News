---
layout: post
title: "Shatranj 1.5 Adds 3D Boards and Offline Game Review"
date: 2026-12-11 16:54:00 +0000
summary: "Move by Move update brings 3D piece sets across Classic, Spectranext, Next and desktop clients, private position notes, sound cues, STATS, and offline review."
tags: [games, software]
source_url: "https://github.com/IgnacioMonge/shatranj/releases/tag/v1.5"
source_name: "GitHub"
image: "/assets/images/posts/shatranj.png"
image_alt: "Shatranj 1.5 Classic 3D board screenshots showing CLASSIC, ISOMET and SCULPT piece themes"
image_credit: "Image: IgnacioMonge (via GitHub)"
---

Shatranj 1.5, codenamed "Move by Move," updates IgnacioMonge's online Spectrum chess client with a 3D board view, private notes attached to positions, and offline game review across Classic Spectrum, Next, Spectranext, and desktop clients.

Network play continues between classic Spectrum, Next, Spectranext, and desktop packages for Windows, macOS, and Linux. On Classic and Spectranext, the new 3D view offers CLASSIC, ISOMET, and SCULPT pieces. On the Spectrum Next, CALIF, MPCHESS, and TOTOY each have their own 3D pieces on a 640×256 board. Desktop Qt clients add a 3D board with camera controls.

During play, Spectrum machines announce opponent moves, check, offers, chat, and lost connections with short sound cues; a 48K without AY uses its speaker. On Classic and Next, STATS shows captures and turn times while the game continues. Promotion on Spectrum lets players preview queen, rook, bishop, or knight before confirming.

Private notes can be attached to the current position from OFFER → NOTE or with `/comment`, then saved with the game. The opponent never receives them. Offline review loads annotated PGN or saved games, steps through half-moves, jumps by move number, and can auto-play; review is silent.

Packages are available for ZX Spectrum Classic, ZX Spectrum Next, Windows x86_64, Linux x86_64, and macOS on Apple Silicon and Intel from the GitHub release page.
