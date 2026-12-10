---
layout: post
title: "NEXTAmiga Brings Amiga Cores to ZX Spectrum Next"
date: 2026-12-10 09:47:00 +0000
summary: "RetroPortLab's project adds downloadable A500 and AGA Amiga cores, with KS2 LITE edition for owners of earlier Next hardware."
tags: [hardware, software, emulators]
source_url: "https://www.spritefountain.com/nextamiga-zx-spectrum-next-ks2-lite/"
source_name: "Sprite Fountain"
---

RetroPortLab's NEXTAmiga project has released downloadable Amiga cores for the ZX Spectrum Next, with version 0.12.6 adding a LITE edition for KS2 owners alongside fuller KS3 releases.

The project, led by Mike Cottrell, ports MiSTer's Minimig implementation to the Next's FPGA, recreating Amiga hardware that can load disk images from the SD card. The release offers different builds matched to specific Next hardware capabilities.

KS2 owners receive a basic A500 configuration with ADF floppy loading, though without HDMI audio support. KS3 (Issue 5) owners with 4MB RAM can choose between two cores: an A500 core with cycle-exact 68000 implementation targeting software that relies on precise processor timing, and an AGA core that adds A500, A600, A1200, and CD32 configurations with 68020 options.

The KS3 package includes both cores in a single download. Memory limits constrain A1200 configurations to 2MB chip RAM and 1MB fast RAM, while CD32 mode supports CUE/BIN CD images and saved game memory. CHD files require conversion before use.

Installation involves copying the downloaded Amiga and Amiga AGA folders to `/machines/` on the SD card, adding Kickstart ROMs and disk images under `/amiga/`, then selecting and flashing the core through the Next's core selection screen. Users must flash the core through the selection menu; simply copying files to the card leaves the older version active.

Version 0.12.6 fixes HDF hard disk booting and improves disk access. Hard disk users need an A600 Kickstart ROM for the A500 core or an A1200 3.1 ROM for the AGA core. Kickstart ROMs are not included in the download.

Display options for KS3 include HDMI output at 720×576 50Hz, with VGA supporting both 31kHz and 15kHz RGB output. Raspberry Pi acceleration appears on the project's roadmap rather than among current features.

The NEXTAmiga cores join the QL and C64 implementations already available, further expanding the Next's capabilities beyond its native ZX Spectrum functionality.
