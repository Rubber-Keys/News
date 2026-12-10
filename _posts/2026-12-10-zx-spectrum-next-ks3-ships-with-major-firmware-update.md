---
layout: post
title: "ZX Spectrum Next KS3 Machines Ship with Major Firmware Update"
date: 2026-12-10 10:01:00 +0000
summary: "Issue 5 boards feature upgraded FPGA and 4MB RAM, while System/Next 26.11a brings Blitter and zero-wait-state 28MHz to all Next models."
tags: [hardware, community]
source_url: "https://retrogamecoders.com/zx-spectrum-next-ks3-review/"
source_name: "Retro Game Coders"
---

The ZX Spectrum Next Kickstarter 3 (KS3) machines began reaching backers in November 2026, following a successful £2.6 million campaign that ran from July to August 2025. The Issue 5 boards represent a significant hardware upgrade over previous Next models.

The KS3 Issue 5 board uses an Artix-7 XC7A35T FPGA—nearly three times the size of the Issue 2 chip—and includes 4MB of RAM (1792KB available to software), double the previous generation's capacity. Additional features include two SD card slots (internal microSD and external full-size), built-in WiFi and real-time clock, and enhanced VGA colour support with 12-bit colour output.

The expansion port now carries +3 disk signals, enabling the Next to read real +3 floppy disks when paired with appropriate hardware. The larger FPGA also enables new cores beyond the standard ZX Spectrum Next, including fully licensed Sinclair QL and Commodore 64 implementations.

Alongside the hardware rollout, SpecNext Ltd released System/Next 26.11a, bringing major performance improvements to all Next models—KS1, KS2, and KS3 alike. The update introduces the zxnDDMA (also called the Blitter), an enhanced DMA controller that supports physical addressing, rectangles, transparent colours, fill operations, and Layer 2 positioning.

Most significantly, the update removes wait states at 28MHz for both CPU and DMA operations across all board revisions, delivering measurable speed improvements in NextBASIC programs and machine code. The team emphasised that all three Next generations continue to run the same software, maintaining compatibility while extending capabilities.

The firmware also includes NextZXOS v2.10a, firmware 1.46, updated cores, additional Spectrum personalities (including Arabic, French, Spanish, Swedish, and Microdigital TK variants), and support for the AlpineNext Raspberry Pi Zero accelerator distribution with SPI mode and TZX pause/play/rewind features.

The KS3 rollout confirms the Next's position as an actively developed modern Spectrum platform, with the team continuing to deliver on the promise that all Next owners benefit from ongoing software and firmware improvements regardless of which Kickstarter they backed.
