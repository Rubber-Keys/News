---
layout: post
title: "SpectrumDeck 1.0 Brings Cover-Art ZX Spectrum Core to Analogue Pocket"
date: 2026-12-10 16:52:00 +0000
summary: "Open-source openFPGA core emulates 48K, 128K, and Pentagon models with 320×288 cover-art library, hardware save states, and 16 video effect modes."
tags: [hardware, software, emulation]
source_url: "https://github.com/alfatreze/SpectrumDeck/releases/tag/v1.0.0"
source_name: "GitHub"
image: "/assets/images/posts/spectrumdeck.png"
image_alt: "SpectrumDeck cover-art game library interface showing game covers in a grid layout"
image_credit: "Image: alfatreze (via GitHub)"
---

An open-source openFPGA core for the Analogue Pocket has reached version 1.0, bringing comprehensive ZX Spectrum emulation with a cover-art game library and extensive customisation options.

SpectrumDeck 1.0 emulates the ZX Spectrum 48K, 128K, +2A/+3, and Pentagon models, with support for ULA+ and dual YM2149 TurboSound. The core features a 320×288 cover-art game library with metadata, multi-tape swap support, an action tray, a full virtual keyboard, and per-game configuration that persists in a controls.sav file.

Hardware features include save states (called "Memories" in the Analogue Pocket system) and Sleep/Wake support, allowing players to pause and resume games at any time.

The core offers 16 real-time video effect modes, including two 2× pixel scalers (MMPX and SuperEagle), Adaptive CRT, Soft CRT, PVM D65, PAL RF, Smart Dedither, GigaScreen, Color Bloom, and several phosphor curve options (P31, P39, P3 Amber, Vector Cyan, Sepia, and Handheld LCD). The system automatically detects when the Pocket is docked for RGB888 output.

Audio processing includes 14 audio effect modes with three strength settings plus a Pocket speaker mode, all implemented as post-mix stereo DSP effects tailored for both the Analogue Pocket's built-in speakers and headphones or dock output.

SpectrumDeck launches TAP, TZX, Z80, and SNA files directly. Users must supply their own boot.rom file, and the core includes non-blocking boot.rom recovery if needed.

Installation can be performed manually by extracting the release ZIP to the Analogue Pocket's SD card root, or through Pocket Sync and the pupdate plugin, with the release including an updaters.json file linking directly to the SpectrumDeck Pocket Sync repository. Existing game libraries and configuration files are preserved when updating.

The project is released under the GPL-3.0 licence and is available as a free download from the SpectrumDeck GitHub repository.
