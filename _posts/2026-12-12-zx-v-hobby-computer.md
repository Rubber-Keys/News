---
layout: post
title: "ZX-V: New 32-bit Hobby Computer Inspired by the ZX Spectrum"
date: 2026-12-12 16:55:00 +0000
summary: "Creator Cronomantic announces ZX-V, a RISC-V hobby computer with Sinclair-compatible BASIC, per-pixel colour, two AY chips plus sample channels, SD card TAP/TZX loading, and emulators for Windows, Linux and the browser."
tags: [hardware]
source_url: "https://zx-v.org/"
source_name: "ZX-V"
image: "/assets/images/posts/zx-v-og.png"
image_alt: "ZX-V promotional image with the motto Switch it on. You're in BASIC. and screenshots of built-in games"
image_credit: "Image: ZX-V (zx-v.org)"
---

Cronomantic has announced ZX-V, a new 32-bit hobby computer in the spirit of the ZX Spectrum — described on the official site as neither a clone nor an emulator. The project was publicised on [X](https://x.com/cronomantic/status/2131668443208286425) on 12 December 2026, pointing to [zx-v.org](https://zx-v.org/).

The machine boots into a Sinclair BASIC–compatible BASIC with a full-screen editor, procedures, structured loops, sprites, tile maps, scrolling and music. Colour is per-pixel with no colour clash: each pixel has its own colour, using the Spectrum palette or another, with 16 colours per line from a 65,536-colour space (up to 64 on screen). Sound covers two AY-3-8912 chips (six channels), twelve sample channels in stereo, and the beeper. Storage is a microSD card that can also read Spectrum `.TAP` and `.TZX` files, with games and examples built into a ROM drive.

Hardware is based on two Raspberry Pi Pico 2 boards — one for the Hazard3 RISC-V (RV32IMAC) CPU at 144 MHz and BASIC, the other for video and sound in a ULA-like role — with HDMI/DVI output. The board design is open hardware under CERN-OHL-W v2. The site notes that revision 1.1 is a checked design not yet built, while revision 1 is the working board shown in the photos.

A free emulator is available for Windows, Linux and the browser, with firmware packages for the Picos. Built-in example games can be listed with `CAT "ROM:"` and loaded from the ROM drive; their source is in the project repository. Developers can also use a ZX-V target of Boriel's ZX Basic compiler and a C SDK for native RISC-V programs.

Further documentation, downloads and news are on [zx-v.org](https://zx-v.org/).
