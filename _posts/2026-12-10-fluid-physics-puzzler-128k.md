---
layout: post
title: "Fluid: Physics Puzzle-Platformer Converted from Spectrum Next to 128K"
date: 2026-12-10 16:56:00 +0000
summary: "Water droplet with 16-particle physics navigates 60 rooms, transforming between water, ice, and steam states while running at 50 frames per second."
tags: [games]
source_url: "https://shrek128.itch.io/fluid-zx-spectrum-128k"
source_name: "itch.io"
image: "/assets/images/posts/fluid.png"
image_alt: "Fluid game screenshot showing the water droplet character in a laboratory room with hot plates and pipes"
image_credit: "Image: shrek128 (via itch.io)"
---

A physics puzzle-platformer originally created for the ZX Spectrum Next has been converted to run on the 128K, bringing a water droplet character with particle-based physics to the classic hardware.

*Fluid* places players in control of a droplet made of 16 particles held together by surface tension. The droplet stretches when running, splats when landing, and jiggles when hitting walls. Players navigate a dark laboratory filled with pipes, hot plates, and freezers, collecting rainbow shards at the end of each of 60 rooms.

The core mechanic revolves around transforming between three states: water, ice, and steam. Water can run, jump, and flatten itself to slip through low tunnels, but spikes burst it into tiny drops and it falls through grates. Ice forms a solid block immune to spikes and able to cross grates, but it can only slide and cannot jump or turn. Steam rises, rides air currents, and floats across chasms unreachable by water, but must reach a cold pipe to condense back into water.

State changes are triggered by environmental features rather than button presses. Hot plates melt ice and boil water into steam, freezers turn water into ice, cold pipes condense steam, and fans blow water and steam upwards. Each level functions as a small puzzle requiring players to determine the correct sequence of transformations and execute the solution.

The game includes passwords every 10 levels, with every eighth level serving as a harder challenge and level 60 as the finale. Players can replay completed levels at any time, and the game times both individual levels and full playthroughs. If left idle in the menu, the game demonstrates one of the levels automatically.

The 128K conversion maintains the same droplet size, jump height, and physics as the Next version, with the first ten levels replicating the Next puzzles exactly. The droplet uses 16 particles instead of 32, but its behaviour matches the original. The developer created a Python physics model and ensured the Z80 implementation matches it exactly, with automated testing replaying solutions for all 60 levels across 36,354 frames.

Technical optimisations include code without loops (each particle's calculation is written separately at fixed addresses), fast memory placement to avoid screen contention, flicker-free drawing with off-screen composition, and frame-skipping rather than slowdown when timing is tight. The droplet has no colour of its own and instead takes the colour of the air—cyan for water, white for ice and steam—with the entire level changing colour during transformations.

Levels 11–60 are generated from sections including chasms with spikes, pillars, steps, tunnels, ice bridges, wind columns, and steam flights. A difficulty measurement system ensures the challenge rises appropriately, with an automated bot testing solutions before release to confirm all 60 levels can be completed.

Music plays three of the original six channels from the Next version, and sound effects are rewritten for the AY chip, playing over the music on one channel.

Controls include O/P to move left/right, Q or Space to jump (water only), A (hold) to flatten, R to restart the level, H to toggle sound effects, M to toggle music, and Break (Caps Shift + Space) to return to the menu. Kempston joystick is also supported.

The game is available on itch.io on a name-your-own-price basis, with both a TAP file and an SNA snapshot included. Players with divMMC and esxDOS can save progress automatically to a fluid.sav file on the SD card; others continue using passwords.
