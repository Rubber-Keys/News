---
layout: post
title: "Shatranj 1.6 Thinking Ahead Adds Offline Z80 Chess Engines"
date: 2026-12-27 07:52:00 +0000
summary: "IgnacioMonge's free open-source Shatranj 1.6 adds CX1.0 and CX+1.0 offline Z80 chess engines, THINK pondering, ten CPU save slots, and published benchmark scores across Classic, Next and desktop."
tags: [games, software]
source_url: "https://ignaciomonge.itch.io/shatranj"
source_name: "itch.io"
image: "/assets/images/posts/shatranj-1-6.png"
image_alt: "Shatranj 1.6 Thinking Ahead chess board screenshots across Spectrum platforms"
image_credit: "Image: IgnacioMonge (via itch.io)"
---

IgnacioMonge has released Shatranj 1.6 ("Thinking Ahead"), a free, open-source (GPL-3.0-or-later) 2D and 3D chess client for ZX Spectrum 48K/128K with divMMC, Spectranext cartridge, 2 MB ZX Spectrum Next, and Windows/macOS/Linux, published on 26 December 2026 on [itch.io](https://ignaciomonge.itch.io/shatranj) and [GitHub Releases](https://github.com/IgnacioMonge/shatranj/releases/tag/v1.6). This follows [version 1.5]({% post_url 2026-12-11-shatranj-1-5-move-by-move %}) covered on Rubber Keys on 11 December 2026.

New in 1.6 are built-in offline Z80 chess engines: CX1.0 on Classic and Spectranext (up to 9 plies, with a 2 KiB opening book of 294 positions and 518 weighted moves on levels 5–9), and CX+1.0 on a 2 MB Next at 28 MHz (512 KiB transposition table, 24 KiB KPK bitbase, H=32 8-bit NNUE v2, up to 13 plies). Difficulty spans levels 0–9. THINK pondering during the player's turn is available across all three platforms. CPU games gain ten save/load/review slots with private notes. In-game Help has been reorganised, and Classic shows an animated circling-pawns loading screen. 1 MB Next models cannot launch 1.6 and should stay on version 1.5.

Across the author's published 3,000-game benchmark figures, Shatranj scored 91.7% vs Colossus 4.2, 77.2% vs Quirkafleeg 2.9, 71.2% vs Quirkafleeg NNUE 128K, 55.0% vs Stockfish 19 set to 2100, and 79.3% on 2 MB Next vs Quirkafleeg Next Beta 2.

Downloads and the changelog are on [itch.io](https://ignaciomonge.itch.io/shatranj) and [GitHub](https://github.com/IgnacioMonge/shatranj/releases/tag/v1.6).
