# PROJECT ZERO — Project Status

## Overview

PROJECT ZERO is an original browser-based, first-person 3D shooter prototype. The current playable scene is a practice training arena with target practice and one basic enemy. It is not yet an online multiplayer game.

**Stack:** JavaScript ES modules, Three.js (`^0.182.0`), Vite (`^7.3.1`), HTML and CSS. Gameplay is primarily in `src/main.js`; interface markup is in `index.html` and styling is in `src/style.css`.

## Build status

- **Build 001 — Implemented; build-verified.** Initial browser FPS training prototype and arena entry flow.
- **Build 002 — Implemented; build-verified.** Practice gameplay reliability, HUD, performance monitoring and rendering work.
- **Build 003 — Implemented in prototype; build-verified.** Combat foundation, player systems and basic enemy AI.
- **Build 004.0 — Concept documentation complete.** Four approved character concepts and technical art standards are documented. This is documentation completion only: no character models, art assets or gameplay systems were produced in this task.
- **Manual testing:** Do not infer from a successful build. The sprint-jump issue is user-reported and remains unresolved; other feature-level manual test status is not recorded here unless confirmed by the user.
- **Committed:** Git status was clean when this documentation was started. That does not establish when or whether individual features were committed.

## Current gameplay systems

Status below describes what is present in the inspected source. A build verifies compilation and bundling, not in-browser behavior.

- **Arena and practice targets — Implemented; build-verified.** Raycast shooting, obstruction checks, target health, one-time elimination scoring and practice reset.
- **Player controls — Implemented; build-verified.** WASD movement, sprint, mouse look/pointer lock, crouch, gravity-based jump, pause/focus handling and collision bounds. **Sprint jumping remains unresolved** (see `KNOWN_ISSUES.md`).
- **Weapons — Implemented; build-verified.** Semi-automatic pistol and automatic assault rifle with separate ammunition, reload, damage, fire interval and recoil; scroll-wheel switching.
- **Player health — Implemented; build-verified.** 100 HP, damage feedback, death collapse and reset. H is a temporary damage test key during active play.
- **Enemy — Implemented; build-verified.** Procedural stationary-model character with patrol, 15-unit detection visualization, multi-height line of sight, awareness/search, obstacle-aware movement and independent pistol combat/ammunition. No confirmed manual gameplay test is recorded here.
- **HUD and diagnostics — Implemented; build-verified.** Practice score, health, active weapon/ammo, feedback overlays and F3 performance monitor.
- **Rendering — Implemented; build-verified.** Three.js shadows and arena lighting. Visual quality has not been certified across devices.

## Next work

See `ROADMAP.md`. Character production must follow `CHARACTER_BIBLE.md` and `TECHNICAL_ART_STANDARDS.md`. Planned builds are not implemented until the code/assets and status are updated and verified.
