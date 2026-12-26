# PROJECT ZERO — Changelog

This is a concise development record based on the repository and project history. “Build-verified” refers to production build checks reported during development; it does not imply manual gameplay testing.

## Build 004.0 — Art direction

- Documented the four approved character concepts in `CHARACTER_BIBLE.md` and established technical art and asset-delivery standards in `TECHNICAL_ART_STANDARDS.md`.
- Marked concept documentation complete. This milestone did not create 3D art, character models or gameplay implementation.
- Recorded individual approved concept sheets as the visual source of truth, one-at-a-time character production, and the shared weapon-system rule.
- Finalised Yuma's modelling specification and browser-oriented low-poly/mid-poly direction. Yuma production is ready to begin; no model has been created.

## Build 003 — Combat and player/enemy foundations

- **003A:** Added target health and per-shot damage, hit/elimination feedback, weapon recoil, and pistol/assault-rifle switching with independent stats and ammunition.
- **003B:** Added player health, HUD feedback, death collapse and practice reset integration.
- **003C:** Added crouching and gravity-based jumping, then refined death collapse behavior.
- **003D:** Added a procedural enemy with detection, multi-height visibility, awareness memory, obstacle-aware chase/search movement and pistol combat. Added a floor detection-range visualization and repeatable patrol waypoint selection.
- **Verification:** Production builds and `git diff --check` were run during these changes. The sprint-jump issue remains unresolved; see `KNOWN_ISSUES.md`.

## Build 002 — Practice reliability and presentation

- Improved player collision, weapon obstruction, pause/focus handling, practice reset, shot obstruction and target scoring reliability.
- Audited and corrected empty-ammo feedback; improved HUD accuracy, responsive menu layout, readability and accessibility.
- Added an F3 performance monitor for FPS, frame time, draw calls and triangles.
- Iterated on directional shadow coverage, resolution and filtering in Three.js.
- **Verification:** Build checks were run during development. Shadows were reported invisible during earlier iterations; the later source configuration was build-verified, but visual behavior should not be described as manually confirmed without user confirmation.

## Build 001 — Playable FPS prototype

- Established the Vite/Three.js browser project and training arena with an Enter Arena flow.
- Added first-person movement, mouse aiming/pointer lock, shooting, targets, ammunition/reload and practice HUD foundations.
- Fixed the arena entry/start flow and established the initial playable prototype.
- **Verification:** Production build was reported successful during development. Manual testing status is not implied here.
