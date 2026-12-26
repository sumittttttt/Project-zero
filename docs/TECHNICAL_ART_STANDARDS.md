# PROJECT ZERO — Technical Art Standards

These standards guide future character and environment production for a **browser-based Three.js game**. Final polygon budgets and texture resolutions are **technical targets to establish through browser performance testing**; no fixed budgets are set here.

## Art direction

- Create original stylized 3D art with clear silhouettes, modern forms, colourful environments and competitive readability.
- Use an optimised stylized low-poly to mid-poly approach suitable for a browser game, not AAA-level geometry. Prioritise silhouette, proportions, readable faces and distinctive design details.
- Avoid unnecessary geometry, materials, textures and excessive surface detail.
- Valorant is a visual-direction reference only. Do not copy its characters, assets or designs.
- Approved individual concept sheets in `CHARACTER_BIBLE.md` are authoritative. Do not substitute a combined lineup poster or reinterpret an approved character without approval.
- Introduce character models one at a time and review each against its approved concept before proceeding.

## Character scale, topology and rigging

- Keep character proportions and scale consistent across the roster so characters read clearly together in the arena. Establish numeric scale references during production.
- Build efficient, clean, deformation-friendly topology around joints and facial areas. Preserve readable silhouettes at gameplay distance.
- Character meshes must support the agreed animation set without severe deformation; validate deformation in representative poses before approval.
- Use a consistent, named skeleton hierarchy and coordinate/orientation convention across characters. Keep joint placement and naming stable for reusable animation and retargeting.
- Separate mesh, skeleton and animation responsibilities cleanly. Document any character-specific rig exceptions.

## Materials, textures and effects

- Use reusable Three.js-compatible PBR materials with a restrained material count and clear separation of major surface types.
- Optimise textures for browser memory and loading. Select formats, dimensions and compression through device/performance testing; no final texture resolution is prescribed here.
- Keep ability VFX separate from character base materials so effects can be enabled, tuned and rendered independently.
- Prefer reusable, lightweight VFX setups and avoid making a character’s identity depend on expensive full-screen effects.

## Animation and runtime

- Build reusable animation states and transitions for common movement and combat actions. Keep gameplay animation controls consistent across the roster where practical.
- Validate animation playback, transitions and asset cost in the browser with the current Three.js pipeline.
- Profile representative scenes in target browsers before fixing polygon, texture, draw-call or effect budgets. Treat these values as technical targets to establish through browser performance testing; do not assume fixed budgets in advance.

## Delivery, naming and versioning

- Deliver runtime character assets as GLTF/GLB for Three.js. Include only required meshes, skeletons, materials, textures and animations; avoid unnecessary embedded source data.
- Use predictable folders by asset type and character, for example `public/assets/characters/<character>/` with separate `models/`, `textures/` and `animations/` folders as needed.
- Use lowercase, descriptive, stable names with underscores; include character and content role, such as `yuma_body.glb` or `ghost_idle`.
- Keep source art files separate from runtime exports. Record export settings and update notes when an asset changes materially.
- Version asset changes through the repository history. Do not silently replace an approved concept or production asset; preserve traceable revisions and obtain approval for design changes.
