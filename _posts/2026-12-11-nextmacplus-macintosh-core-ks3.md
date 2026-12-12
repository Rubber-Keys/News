---
layout: post
title: "NEXTMacPlus Brings Macintosh Plus Core to Spectrum Next KS3"
date: 2026-12-11 16:58:00 +0000
summary: "RetroPortLab's MiSTer MacPlus port for KS3 Issue 5 runs Mac Plus through 512Ke with 1 or 4 MB, dual floppies and SCSI disks; v0.7.10 adds 15 kHz RGB with deflicker."
tags: [hardware, software, emulators]
source_url: "https://github.com/RetroPortLab/ZXNEXT-MacPlus/releases"
source_name: "GitHub"
---

RetroPortLab has published the first public releases of NEXTMacPlus, an Apple Macintosh Plus core for the ZX Spectrum Next KS3 (board Issue 5), ported from MiSTer's MacPlus core and started from the Next's Select Core screen.

Version 0.7.7, released on 10 December 2026, runs Mac Plus, Mac SE, Mac 128K, Mac 512K, and Mac 512Ke configurations with 1 MB of memory, or 4 MB on the Plus, SE, and 512Ke. The 68000 runs at the real 8 MHz or at 16 MHz. Storage covers two floppy drives reading `.dsk` images from the SD card, two SCSI hard disks, and an HD20. The release notes say it has been tested on real hardware booting System 6.0.8 and System 7.5.5 from a hard disk image with 4 MB. Mac ROMs are not included; users supply their own `boot0.rom`, `boot1.rom`, or `boot2.rom` files.

Version 0.7.10, released on 11 December 2026, adds 15 kHz RGB for TVs and RGB monitors on the VGA connector (including SCART with composite sync on the HSYNC pin), matching other Next cores. A deflicker filter, on by default in 15 kHz mode, steadies thin lines in the Mac's black-and-white picture on an interlaced screen. Picture and sound settings now have their own menu page.

Installation copies the core into `\machines\macplus` and supporting files into `\macplus` on the KS3 SD card, then selects Mac Plus from Select Core. The project is released under GPL v3 and is available from the RetroPortLab GitHub releases page.
