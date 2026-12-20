---
layout: post
title: "FujiNet for ZX Spectrum Brought Up as Cross-Platform Spectranet Successor"
date: 2026-12-20 07:50:00 +0000
summary: "tschak909 announces FujiNet for the ZX Spectrum: an open-source Wi-Fi ESP32-S3 successor to Spectranet with TNFS, HTTP/HTTPS, multiplayer lobby games, and Spectranet compatibility mode, running today in MAME and FujiNet Go."
tags: [hardware]
source_url: "https://worldofspectrum.org/forums/discussion/62632/fujinet-a-cross-platform-successor-to-spectranet-has-been-brought-up"
source_name: "World of Spectrum Forums"
image: "/assets/images/posts/fujinet-zx-spectrum-bring-up.png"
image_alt: "FujiNet ZX Spectrum Rev0 PCB board top view"
image_credit: "Image: FujiNet / GitHub"
---

tschak909 announced on 19 December 2026 on the World of Spectrum Hardware forum that FujiNet for the ZX Spectrum has been brought up. The project is described as an open-source, Wi-Fi-enabled, cross-platform successor to Dylan Smith's Spectranet, sharing the TNFS network file protocol. The project hub is at [fujinet.online/zx-spectrum](https://fujinet.online/zx-spectrum/).

The hardware design uses an ESP32-S3 for Wi-Fi (no Ethernet cable required), is powered via USB-C, and includes a Kempston joystick port, an edge through-port, an NMI button that saves a snapshot over the network or overlays CONFIG, and Interface 2 cartridge image booting. It is listed as working on ZX Spectrum 48K, 128K, +2, +2A, and +3, with 16K machines getting BASIC `%` statements.

Networking offloads HTTP, HTTPS (with TLS running on the FujiNet rather than the Z80), TCP, and TNFS through a unified `N:` device, accessible from BASIC via `%` statements such as `%open #4,"N:HTTPS://host/path",4` and `INPUT #4`. JSON and XML parsing is available via fujinet-lib in C, with `%json`/`%xml` BASIC commands in review. ZX Printer output can be captured to PDF and accessed from FujiNet's web page.

The Spectrum joins the same FujiNet servers and Game Lobby used by Atari 8-bit, Apple II, Coleco Adam, CoCo, MS-DOS PCs and others. *FujiBlast*, *FujiBarrage*, *M.U.L.E.*, and *Fujitzee* already have Spectrum ports, with *Battleship*, *Texas Hold'em*, and *5 Card Stud* on the way.

A Spectranet compatibility mode runs Spectranet's own firmware over Wi-Fi, emulating ports, paging, flash, and W5100 sockets. In emulation it boots, gets DHCP, mounts TNFS with `%mount`, lists with `%cat`, and loads tapes with `%tapein`. Known limits in Spectranet mode include a roughly 360-byte outgoing UDP limit that prevents saving to TNFS (loading works), and listening sockets that handle one connection at a time. Holding NMI for two seconds returns to FujiNet mode.

The Rev0 6-layer PCB (110 × 108 mm) is schematic- and layout-complete, but nothing has yet run on real Spectrum hardware. Everything currently runs in patched MAME with FujiNet-PC, and anyone can try it without hardware via FujiNet Go ZX Spectrum on Linux, Windows, and macOS. Native FujiNet-mode tape and snapshot loading is still being designed. KiCad files, firmware, and preliminary manuals are open source on GitHub. The team is seeking volunteers to review the schematic and layout, build Rev0 boards, test-fit the printed case gauge on 48K/48K+, and test firmware across models via the FujiNet Discord.

Details are in the [World of Spectrum Forums discussion](https://worldofspectrum.org/forums/discussion/62632/fujinet-a-cross-platform-successor-to-spectranet-has-been-brought-up).
