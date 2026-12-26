---
layout: post
title: "MS Pacman Emulator Brings Arcade Ms. Pac-Man ROMs to Spectrum +2A/+3"
date: 2026-12-26 07:47:00 +0000
summary: "Seagal112's free MS Pacman Emulator v0.5 for ZX Spectrum +2A/+3 forks Simon Owen's pacemuzx so users can run their own Ms. Pac-Man arcade ROM sets on Spectrum hardware."
tags: [emulators, games]
source_url: "https://seagal112.itch.io/ms-pacman-zx"
source_name: "itch.io"
image: "/assets/images/posts/ms-pacman-emulator-zx.png"
image_alt: "MS Pacman Emulator for ZX Spectrum screenshot"
image_credit: "Image: Seagal112 (via itch.io)"
---

*MS Pacman Emulator for ZXSPECTRUM* (version 0.5) by Seagal112 was published free on itch.io on 25 December 2026 at 21:34 UTC for ZX Spectrum +2A and +3.

It is a fork of Simon Owen's open-source [pacemuzx](https://github.com/simonowen/pacemuzx) arcade emulator, modified to run the *Ms. Pac-Man* arcade ROM rather than a port or remake. The release contains no original *Pac-Man* or *Ms. Pac-Man* code or graphics. Users must supply their own `mspacman.zip` and `mspacmab.zip` ROM sets, extract them, and point the included GUI generator (`generador.bat`) at them. Python is required to run/build; source code and a Spectrum compiler are included (TAP/TZX output does not require ZEsarUX; generating `.z80` does).

Controls use O/P/Q/A, 3 to insert coins and 1 to start. Known issues noted by the author include performance drops when fruit appears (runs OK at 7 MHz on MiSTer FPGA) and colours still needing to be assigned on some screens.

The author states they handled project direction and relied on free AI tools to assist with assembly and tooling tasks (also tagged "AI Assisted" on itch.io). *MS Pacman Emulator* is free on [itch.io](https://seagal112.itch.io/ms-pacman-zx).
