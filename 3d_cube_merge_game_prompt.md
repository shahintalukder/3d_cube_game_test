# Build a 3D Physics 2048 Cube Shooter Game in React

## Role & Objective
Act as a Senior Creative 3D Web Developer. Build a polished, 60 FPS **3D Physics 2048 Cube Shooter** web game (similar to *Chain Cube 3D*) in **React**. The game must have smooth 3D rigid-body physics, satisfying bounce-and-chain merges, vibrant casual mobile-game visuals, and full desktop + mobile touch support.

---

## Tech Stack
- **Framework:** React (Vite)
- **3D Rendering:** `three`, `@react-three/fiber`, `@react-three/drei`
- **3D Physics:** `@react-three/rapier`
- **State Management:** `zustand`
- **Styling:** Tailwind CSS (or clean modular CSS)

---

## Visual Style & 3D Scene Setup
1. **Camera & Lighting:**
   - High-angle perspective camera (`position: [0, 13, 14]`, `fov: 36`) looking down the length of the board.
   - Bright, cheerful casual lighting with `ambientLight`, a shadow-casting `directionalLight`, and soft shadows on the board.
2. **Tropical Beach Backdrop:**
   - Vibrant background gradient transitioning from bright sky/ocean blue at the top to warm sandy yellow at the bottom.
   - Optional lightweight stylized palm fronds or beach accents along the edges.
3. **Wooden Game Tray:**
   - A rectangular light-wood board (`#f6c478`) with raised dark-wood side and back borders (`#a16207`).
   - Add **tall invisible physics containment walls** around the left, right, and back edges so cubes that hop during merges never fly off the board.
   - A **dashed yellow danger line** near the front launch zone.
4. **Rounded Numbered Cubes:**
   - Use `@react-three/drei`'s `<RoundedBox>` for dice-like smooth beveled edges.
   - Generate and **cache** an HTML5 `CanvasTexture` per power of 2 (`2` through `2048+`) with crisp bold white numbers centered on all 6 faces and a subtle glossy inner border.
   - Use this vibrant color palette:
     - `2`: `#facc15` (Yellow)
     - `4`: `#38bdf8` (Sky Blue)
     - `8`: `#ef4444` (Red-Orange)
     - `16`: `#65a30d` (Lime Green)
     - `32`: `#374151` (Dark Charcoal)
     - `64`: `#c026d3` (Magenta)
     - `128`: `#4f46e5` (Royal Blue)
     - `256`: `#dc2626` (Crimson)
     - `512`: `#15803d` (Forest Green)
     - `1024`: `#b45309` (Bronze/Gold)
     - `2048`: `#7c3aed` (Violet)

---

## Core Gameplay & Physics Mechanics
1. **Drag-to-Aim & Shoot:**
   - Use an invisible pointer-capture plane over the board to track `onPointerDown`, `onPointerMove`, and `onPointerUp`.
   - Clamp the ready-to-shoot preview cube's X position within the board's inner width.
   - Render a semi-transparent glowing white aiming rail extending forward from the preview cube.
   - On pointer release, spawn a physics `<RigidBody>` cube with forward linear velocity (`z: -22`) and a brief (`450ms`) reload cooldown before the next random cube (`2, 4, 8, 16, 32`) appears.
   - Ensure `touch-action: none` on the game container so mobile dragging never scrolls the page.
2. **Collision, Merge & Chain Reactions:**
   - Detect collisions via Rapier's `onCollisionEnter`.
   - **Deduplication (Critical):** Maintain a `mergingIds` Set so that when two identical cubes collide and both fire `onCollisionEnter` on the same frame, they only merge once.
   - On merge:
     - Remove both colliding cubes.
     - Spawn a new cube with `value * 2` at their midpoint (slightly elevated on Y).
     - Apply an **upward hop impulse** (`y: ~6.5`) and a playful random angular velocity so it tumbles in the air.
     - **Magnetic Chain Nudge:** If another cube with the same new value already exists on the board, angle the hop velocity gently toward it to encourage satisfying chain-reaction combos.
3. **Game Over Detection:**
   - Place a Rapier `sensor` collider behind the dashed yellow danger line.
   - Ignore newly launched cubes for the first `1.2` seconds. If any settled cube remains inside the danger zone for more than `2` seconds, trigger a clean Game Over modal with a "Play Again" button.

---

## Juice, VFX & Audio
1. **Merge Effects:**
   - Spawn a burst of small 3D diamond/octahedron particles scattering outward from the merge point.
   - Display a floating `+10` popup (using `<Html>` or a sprite) that rises and fades out.
2. **Procedural Combo Audio (Web Audio API):**
   - Synthesize a soft wooden pop/marimba sound on merge without requiring external audio files.
   - Increase the pitch (`1.0x`, `1.15x`, `1.3x`, `1.45x`) for rapid chain merges happening within 1 second of each other.

---

## Casual Game HUD (Overlay)
Render a crisp, non-blocking React overlay (`pointer-events: none` on containers, `pointer-events: auto` on buttons) on top of the `<Canvas>`:
- **Top Left:** Rounded dark pill showing the **Diamond Counter** (`💎`) that increments by `+10` on every merge.
- **Top Center:** **Goal Progress Bar** displaying the current highest cube milestone progressing toward the next goal (e.g., `512` -> `1024`).
- **Left Side Controls:**
  - **Audio Mute/Unmute** button.
  - **Magnet Power-up:** Automatically finds a matching pair of cubes on the board and merges them immediately.
  - **Bomb Power-up:** Toggles bomb mode (with a badge showing remaining count); tapping any cube on the board destroys it with a small burst effect.

---

## Deliverables & Code Quality
- Organize the project cleanly into modular files:
  - `src/utils/cubeTextures.js` (cached canvas textures)
  - `src/utils/sound.js` (Web Audio API synth effects)
  - `src/store/useGameStore.js` (Zustand store with merge deduplication, power-ups, and VFX bursts)
  - `src/components/Cube.jsx` (Rapier RigidBody + RoundedBox)
  - `src/components/GameBoard.jsx` (Tray, walls, danger line, aiming system)
  - `src/components/MergeEffects.jsx` (Diamond particle bursts & `+10` popups)
  - `src/components/HUD.jsx` (Casual UI overlay & Game Over modal)
  - `src/App.jsx` (Canvas, lighting, physics world, and HUD)
- Ensure there are no physics tunneling bugs, no duplicate merges, and smooth performance on both desktop and mobile browsers.