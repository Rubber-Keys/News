---
layout: post
title: "DanSnap Archive 48K v1.0 MAX: Snapshot Manager for Dandanator Mini / Multiply"
date: 2026-12-26 16:56:00 +0000
summary: "juanpuertolla's free CC BY-SA 4.0 DanSnap Archive 48K v1.0 MAX turns a Dandanator Mini / Multiply into a modern Transtape/Multiface-style snapshot manager for ZX Spectrum 48K, with English and Spanish releases."
tags: [hardware, software, tools]
source_url: "https://github.com/juanpuertolla/dansnap-archive/releases/tag/v1.0-48k-en"
source_name: "GitHub"
image: "/assets/images/posts/dansnap-archive-48k.png"
image_alt: "DanSnap Archive 48K v1.0 MAX snapshot menu preview"
image_credit: "Image: juanpuertolla (via GitHub)"
---

juanpuertolla has released DanSnap Archive 48K v1.0 MAX, a free (CC BY-SA 4.0) snapshot archive manager that turns the Dandanator Mini / Multiply into a modern Transtape/Multiface-style tool for the ZX Spectrum 48K. GitHub releases were published on 26 December 2026 at 10:03 UTC, and the author posted as juanpuerto on the [Spectrum Computing forums](https://spectrumcomputing.co.uk/forums/viewtopic.php?t=16802) the same day. The project author confirms the English build works on real ZX Spectrum 48K hardware with a Dandanator Multiply Plus V2 alongside the Spanish release. A 128K edition is planned.

Of the 512 KiB flash, 356 KiB is available for dynamically allocated Z80-compressed snapshots (no fixed slot count), with custom snapshot names, individual deletion, a free-space readout, and power-off persistence — no SD card or computer is required once the ROMSET is installed. Individual EAR/MIC import and export as `.DSA` files support turbo speeds (export up to about 4×, import up to 1.78×). Full 512 KiB flash backup and restore include CRC32 checks. Standalone offline HTML tools (`DanSnap_Audio_Backup_v1.0.html`, `DanSnap_Snapshots_v1.0.html`) and optional Python utilities are also provided.

English ([`v1.0-48k-en`](https://github.com/juanpuertolla/dansnap-archive/releases/tag/v1.0-48k-en)) and Spanish ([`v1.0-48k-es`](https://github.com/juanpuertolla/dansnap-archive/releases/tag/v1.0-48k-es)) releases share the same flash layout and format (UI-only localisation). The project requires external DanSnap, Multiply, and ROM Generator 10.4.3 (not modified or bundled). Rebuilding and transferring a ROMSET erases existing saves, so users should export a backup first. Credits list Dandare, Mad3001 and OverCLK.

Details and discussion are on the [Spectrum Computing forums](https://spectrumcomputing.co.uk/forums/viewtopic.php?t=16802); downloads are on [GitHub](https://github.com/juanpuertolla/dansnap-archive/releases/tag/v1.0-48k-en).
