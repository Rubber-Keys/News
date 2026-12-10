---
layout: post
title: "BridgeZX 1.3.0 Adds Two-Way Wi-Fi File Transfer"
date: 2026-12-10 17:04:00 +0000
summary: "Round Trip update enables Spectrum to send files and folders back to PC over Wi-Fi, with CRC-16 verification and 96 KiB/s speeds on Next."
tags: [software, tools]
source_url: "https://github.com/IgnacioMonge/BridgeZX/releases/tag/v1.3.0"
source_name: "GitHub"
---

BridgeZX version 1.3.0, codenamed "Round Trip," now enables ZX Spectrum and Spectrum Next machines to send files and folders back to a desktop computer over Wi-Fi, completing two-way file transfer capability.

The update allows Classic ZX Spectrum and Spectrum Next machines with divMMC or ZX-Uno with an ESP module to send files, folders with subfolders, or files matching a pattern such as `*.tap` back to a PC. The command-line tools `.brzx -send` on Classic and `.brzxn -send` on Next can send up to 999 files at once, with the system remembering the last computer address for simpler subsequent transfers.

On NextZXOS 2.07 or later, the file browser gains a "seNd to PC" option for files and folders, plus a "Filter..." option for filename masks with or without subfolders, after opening the included BRZXMENU.DOT file once.

The desktop client window handles both sending to and receiving from the Spectrum. Users enable reception, and the window displays the Spectrum command needed to save the computer's address. Received files go to Downloads/BridgeZX or a remembered folder, with an "Open folder" button for quick access.

Reception is confirmed via CRC-16 checking and receipts from the computer, allowing the system to distinguish confirmed, rejected, and uncertain files. Files sent again only replace the computer's copy after the CRC passes, making retransmission safe.

Transfer speeds have improved, with the Next sending at 2 Mbaud (falling back to 115200 baud if the ESP module refuses the switch) and reaching approximately 96 KiB/s on real hardware. Classic Spectrum sending uses fewer CPU cycles per block.

Both Spectrum models now share the UartZX driver. On the Next, the next block is requested while the current block is being written to the SD card, and UART errors only fail the affected file rather than the entire transfer.

Classic Spectrum systems with esxDOS 0.9.0 or later and long filenames enabled (`LFN=1`) now preserve long filenames in both directions.

The update includes new visual feedback: Classic shows the BridgeZX wordmark and green progress bars while receiving, while Next displays a Layer 2 transfer list with a speed chart.

From version 1.3.0 onwards, the "Check Updates" feature installs the Spectrum loader and payload together over the network, ensuring version matching. When upgrading from 1.2.x, users must manually copy both the loader and payload files to the SD card of each machine before the network update feature takes over.

The release also fixes multiple ESP, BREAK, and desktop client issues. Desktop applications are available for Windows x64, Linux x86_64, and macOS (both Apple Silicon and Intel). The project is released under the MIT licence.

Classic sending requires memory at addresses 32128-65280 to be free, with the per-file limit set at 2 MiB. The developer recommends using BridgeZX on a trusted local network.
