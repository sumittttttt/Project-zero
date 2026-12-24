# PROJECT ZERO — Game Design

## Vision

PROJECT ZERO is an original, stylized 3D hero shooter. Its visual direction takes inspiration from the readable, graphic approach of *Valorant* while using original characters, environments and presentation. The target look uses stylized 3D hero characters, distinctive silhouettes, modern outfits, colourful environments and strong competitive readability.

## Agent concepts

The initial roster is planned as four selectable agents. **Viper, Nova, Ghost and Titan are working names and concepts**, not a claim that selectable agents currently exist in the prototype. Future agents are expected to have distinct identities and agent-specific abilities; ability designs remain future work.

## Current prototype design

These systems are represented in the current implementation; build verification does not establish that each has been manually play-tested.

- **Weapons:** Pistol (semi-automatic, 12-round magazine, 48 reserve, 30 damage) and assault rifle (automatic, 30-round magazine, 120 reserve, 50 damage). Scroll wheel switches weapons; R reloads. Weapon recoil is separate by weapon.
- **Movement:** WASD, Shift sprint, Left Ctrl crouch and Space jump, with mouse look, arena collision and pointer lock. Sprint jumping is a known unresolved issue.
- **Health:** Player starts with 100 HP. Damage feedback and a first-person death collapse are present; T resets practice. H temporarily applies test damage during active gameplay.
- **Practice targets:** Successful unobstructed shots deal damage; target elimination adds score once, and reset restores target and practice state.
- **Enemy:** One procedural character patrols, detects the player within 15 world units with multi-height line of sight, remembers/searches the last known position, navigates around solid bounds and uses an independent pistol system. Enemy behavior remains a basic prototype, not a finished hero or multiplayer opponent.

## Future ideas (not implemented)

- Selectable agents and agent-specific abilities.
- Expanded maps, game modes and online Team Deathmatch.
- Further enemy behavior and presentation beyond the current patrol, awareness, navigation and pistol prototype.
