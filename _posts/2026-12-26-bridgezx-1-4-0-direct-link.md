---
layout: post
title: "BridgeZX 1.4.0 Direct Link: Spectrum-to-Spectrum Wi-Fi Without a PC"
date: 2026-12-26 07:53:00 +0000
summary: "Ignacio Monge's BridgeZX 1.4.0 adds direct Spectrum-to-Spectrum Wi-Fi transfers, raises the file limit to nearly 4 GiB, dual SD switching, faster UART, and macOS Qt packaging fixes."
tags: [software, tools]
source_url: "https://github.com/IgnacioMonge/BridgeZX/releases/tag/v1.4.0"
source_name: "GitHub"
---

Ignacio Monge released BridgeZX 1.4.0 ("Direct Link") on GitHub on 25 December 2026 at 12:32 UTC, and posted about it on Spectrum Computing's Brand New Software forum the same day. The update builds on [BridgeZX 1.3.0 ("Round Trip")]({% post_url 2026-12-10-bridgezx-round-trip-release %}), previously covered on Rubber Keys on 10 December 2026.

The headline feature is direct Spectrum-to-Spectrum Wi-Fi transfers with no PC in between — Classic to Next, Next to Classic, Classic to Classic, or Next to Next. `.brzx -send` (Classic) and `.brzxn -send` (Next) automatically detect whether the target is `[PC]`, `[ZX]` or `[NX]`, show that badge before the IP address, adapt long names or collision-safe 8.3 aliases across the queue, support 0-byte files between 1.4 peers, and stop immediately on BREAK.

The single-file and queue limit (up to 999 files) rises to nearly 4 GiB (4,294,967,295 bytes) in either direction when both peers are updated, replacing the old 2 MiB limit. Compressible files up to 2 GiB sent from PC to Classic are compressed automatically in transit. Dual SD card switching (`D` key) works on two-card setups (Next KS3, KS1/KS2 with a second card, or dual-slot divMMC), restoring the original drive on exit.

Classic gains a live dotted UART speed chart in both send and receive modes, plus faster UART handling, aligned SD writes, faster CRC checks and SD read-ahead while sending. On Spectrum Next, writing received files directly to SD sectors with larger buffers reached 122 KiB/s (2.0 MiB in 16.8 s) on a physical KS2 with stock ESP-AT 1.2.0.0; sending from KS2/KS3 boards with older ESP firmware runs at 2 Mbaud with hardware RTS/CTS flow control (93 KiB/s on 4 MiB; earlier boards fall back to 230400 baud). Faster Next startup, a two-brightness `bridgezx` wordmark, a speed chart rescaled smoothly up to 199 KB/s, and a completion chime sounded once at queue end are also included.

Reliability and desktop fixes cover stalls on files containing long runs of `FF` bytes sent from Next, 2 Mbaud RX recovery, KS3 reply glitches, BREAK double-press confirmation while idle, failed files remaining in the final summary, retirement of `.brzxn -fast` (automatic mode already uses 2 Mbaud; `-safe` stays), and a startup crash on recent macOS versions (packaged with Qt 6.11.3 — 1.2.0/1.3.0 installs on affected Macs must be replaced manually). BridgeZX 1.4.0 is on [GitHub](https://github.com/IgnacioMonge/BridgeZX/releases/tag/v1.4.0).
