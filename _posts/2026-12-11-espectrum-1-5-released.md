---
layout: post
title: "ESPectrum 1.5 Adds Spectrum +3, DivIDE/DivMMC, Bluetooth, ULA+ and TurboSound"
date: 2026-12-11 08:02:00 +0000
summary: "Open-source ZX Spectrum emulator for ESP32 boards gains +3 with disk drives, DivIDE/DivMMC storage, Bluetooth gamepads and keyboards, ULA+ graphics, TurboSound, and new audio system."
tags: [emulators, software]
source_url: "https://spectrumcomputing.co.uk/forums/viewtopic.php?t=16665"
source_name: "Spectrum Computing"
---

A major new release of ESPectrum, the free open-source ZX Spectrum emulator for ESP32 boards, adds Spectrum +3 emulation, DivIDE and DivMMC storage interfaces, Bluetooth peripherals, ULA+ graphics, and TurboSound.

ESPectrum version 1.5, released on 8 December 2026, is described by developer Víctor Iborra "Eremus" as the biggest release since version 1.4. The emulator runs on cheap ESP32 boards such as the LilyGo TTGO VGA32 and Olimex ESP32-SBC-FabGL, requiring only a VGA monitor or CRT TV, PS/2 keyboard (or ZX keyboard on some boards), and SD card to boot directly into the Spectrum.

The emulator supports the 48K, 128K, +2, +2A, +3, Pentagon, and Brazilian TK90X/TK95 models with cycle-accurate timing.

Spectrum +3 emulation includes the uPD765 disk controller and both drives A and B, with support for DSK and EDSK disk formats. Copy protections are supported, including OperaSoft (MOT), Final Assault, Platoon, California Games, Captain Blood, Iron Lord, Coin-Op Hits, and Guillermo Tell (Lightgun). Disk writes can be immediate (auto) or held in memory until ejection (offline). Blank +3 disks can be created from the browser, with fast disk and read/write indicator options.

DivIDE arrives with two hard disks as HDF or IMG images, 32 KB or 128 KB of RAM, and per-drive write protection. DivMMC works on ESPectrum's own SD card. Both interfaces ship with esxDOS 0.9.0 included, with Papaya Dezign's permission. No-firmware modes are available for the +3e configuration.

Bluetooth support, powered by the Bluepad32 library, accommodates up to four devices simultaneously: two gamepads, one keyboard, and one mouse. Gamepads act as joysticks 1 and 2, with Switch-style pads showing player 1 or 2 LEDs. The mouse functions as a Kempston mouse. Devices are bound from the Bluetooth menu and reconnect automatically at boot. Bluetooth requires significantly less internal RAM, freeing about 20 KB with it on and 40 KB with it off.

ULA+ graphics are supported when programs use them, with options for spatial, spatiotemporal, or pure temporal dithering, plus optional blue channel dithering. The standard Spectrum palette renders without dithering. When switched off, programs cannot detect the feature.

TurboSound provides two AY chips in NedoPC style, with stereo AY supporting ABC, ACB, and mono layouts. A new DAC audio system can be selected in the driver menu (PWM or DAC, requiring reboot), with DAC enabling 175% and 200% emulation speeds alongside the existing 125%, 150%, and maximum options. The emulator can record AY music to VGM and play PT3, PSG, VGM, and VGZ files.

The TK90X and TK95 Brazilian models gain their Microdigital ULA emulation, measured on real machines, including contention, border, the effect of the I register between 40h and 7Fh, and FLASH rate. The TKMEM-128 interface gives these models the Spectrum 128's paged 128 KB memory.

Refresh rate and machine changes no longer require rebooting the ESP32. Each machine or group remembers its own VGA refresh rate, with a 15-second confirmation dialog that reverts to the old rate if not confirmed. Boot keys switch between 320×240 (4:3), 360×200 (16:9), 320×240 (16:9) in 720p, 15 kHz CRT, and factory reset options.

A new 320×240 (16:9) resolution runs the picture inside 720p mode for TVs and the ESPectrum+ HDMI output, delivering a standard 50 Hz mode. Composite sync in CRT mode (on by default) makes VGA-SCART cables work with or without the XNOR gate. The 360×200 modes and TK modes with scanlines now run at exact refresh rates.

Loading from real audio gains a more efficient sampling algorithm tested with OTLA loads above 20,000 baud, with modern loaders such as deciLoad working even with simple signal adaptation circuits. Selectable sample rates (31.25 to 125 kHz) and a load monitor are included. Fast loading of TZX files now loads standard speed blocks instantly, like TAP files, with everything else loading in real time.

An ESP_INI boot file at the SD card root sets the machine, ROM, snapshot or tape to load at power-on, and fast load settings, applying to that boot only. POK cheat files can be loaded next to the game or from a POKES/ folder, with each cheat switchable via Enter.

Deferred ULA drawing and other performance optimizations deliver gains of 1–3% in normal use and up to 17% in AY-intensive demos. ROMs are stored compressed, the Betadisk can be switched off on non-Pentagon machines, and the Beta Disk has more headroom. A fix addresses PSRAM faults on older ESP32 chips.

The all-files browser cycles through file types with repeated Enter presses. ZIP files are always shown and browsed with the same filter, with files unpacked to a temporary folder cleared at boot. File indexing is faster than ever, with a cache of the last four visited folders containing more than 1,024 files.

Hardware info pages, Italian language support, menu positioning to stay on screen, and spray and reflection effects on the About logo round out the interface improvements. The credits feature a 3D Spectrum 48K that loads like LOAD SCREEN$ and leads into credits with TurboSound AY music.

The emulator supports new boards including ESPectrum+, RobGo-RG (mono and stereo), and includes board detection on first boot with confirmation. A hardware button submenu configures GPIO and action (reset, NMI, stats, or menu). PS/2 reset options offer Normal (with keyboard waits) or Fast (quick boot) modes.

The update requires a full flash from version 1.4 or earlier and needs a board with PSRAM. Boards without PSRAM must stay on version 1.4.15. Screen captures now go to .espectrum/bmp rather than the card's .c folder.

A web flasher requires no tools, flashing straight from the browser at retroespmachine.com/espectrum/#install. The release is available on SourceForge and GitHub. Bug reports, questions, and suggestions are welcomed in the Spectrum Computing forum thread.

The release was presented in a launch stream on 8 December 2026 with Javi Ortiz, "El Spectrumero," David Crespo, and Rodolfo Guerra, available on YouTube. The project is supported through Patreon.
