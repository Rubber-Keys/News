---
layout: post
title: "MetalNext: Bare-Metal Spectrum Next Emulator for Raspberry Pi"
date: 2026-12-16 16:56:00 +0000
summary: "davidprograma's MetalNext 0.5.4 beta turns a Raspberry Pi 3, 4, 400 or 5 into a Spectrum Next without Linux, booting in seconds to HDMI or composite with NextZXOS and save states."
tags: [emulators, software, hardware]
source_url: "https://davidprograma.itch.io/metalnext"
source_name: "itch.io"
image: "/assets/images/posts/metalnext.png"
image_alt: "MetalNext bare-metal ZX Spectrum Next emulator cover for Raspberry Pi"
image_credit: "Image: davidprograma (via itch.io)"
---

davidprograma has released *MetalNext* 0.5.4 beta, a bare-metal ZX Spectrum Next emulator for the Raspberry Pi, announced on [Spectrum Computing](https://spectrumcomputing.co.uk/forums/viewtopic.php?t=16722) on 16 December 2026. It runs without Linux on a Pi 3, 4, 400 or 5: power on and within a few seconds the MetalNext screen appears on HDMI or composite video.

Two play modes are offered. Fast mode loads a `.nex` from the card immediately, with save and load states (35 slots per program). NextZXOS mode boots like a real Next into the menu, Browser and NextBASIC; MetalNext builds the Next SD-card image as a single file from SpecNext's free System/Next (sn-lite) download, and a built-in File Commander copies programs into it. Display options include HDMI at 720p or 1080p (50 or 60 Hz) and 4:3 at 480p or 576p, plus composite in PAL, NTSC, PAL60 and NTSC 4.43. USB pads map as Mega Drive pads and a USB mouse as Kempston mouse; TurboSound and the beeper are supported in stereo or mono. Version 0.5.4 adds a browser file server over Ethernet or Wi-Fi, an internet clock for NextZXOS, and Raspberry Pi 5 support (tried on one board so far).

Setup copies the MetalNext zip to a FAT32 micro SD card, unpacks sn-lite into `METALNEXT/sn-lite`, then powers on the Pi. The itch.io listing discloses AI assistance for code, graphics and text. *MetalNext* is name-your-own-price on [itch.io](https://davidprograma.itch.io/metalnext).
