---
layout: post
title: "NEXTMegaCD Brings Mega Drive and Mega CD to Spectrum Next KS3"
date: 2026-12-11 17:00:00 +0000
summary: "RetroPortLab's first public MiSTer Mega CD port for KS3 supports .cue/.bin and Pi-decoded .chd discs, multi-disc swaps, Mega Drive cartridges up to 3 MB, and HDMI or 15 kHz RGB."
tags: [hardware, software, emulators]
source_url: "https://github.com/RetroPortLab/ZXNEXT-MegaCD/releases/tag/v0.68"
source_name: "GitHub"
---

RetroPortLab has released NEXTMegaCD v0.68, the first public Mega Drive and Mega CD core for the ZX Spectrum Next KS3, ported from MiSTer's Mega CD core.

The core runs the Mega Drive and Mega CD together, including the second 68000, scaling and rotation chip, PCM sound, and CD audio. Discs load as `.cue`/`.bin`, or as `.chd` files decoded on the Next's Pi accelerator, with smooth CD audio and FMV and up to 99 tracks per disc. Multi-disc games can swap discs from the menu. Mega Drive cartridges in `.md`/`.gen` format are supported up to 3 MB, with per-game save RAM kept as `.srm` files. Backup RAM for each game is stored beside its disc, and all discs of a multi-disc title share one save.

Display options include HDMI at 720p, 480p, or 576p for PAL games, plus VGA at 31 kHz or 15 kHz RGB for SCART, with scanlines and aspect options. Controls cover Mega Drive 3- and 6-button pads, joysticks, or the keyboard, with remappable buttons. Region can follow the BIOS or be set to USA, Europe, or Japan.

Installation copies `machines\megacd` and `megacd` to the SD card root, places BIOS, discs, and cartridges under `\megacd`, and starts Mega CD from Select Core. BIOS and games are not included. The project is released under GPL v3 and is available from the GitHub release page.
