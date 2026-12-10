# The Museum of Impossible Objects

A scroll-driven, procedural Three.js art installation: eight distinct galleries joined by animated portals and a non-linear camera path. No external model or audio files are required. Artifact geometry, room architecture, the mirror's parallel world and room-tone audio are generated in the browser.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL. Production build and preview:

```bash
npm run build
npm run preview
```

## Controls

- **Enter the Museum** opens the real hinged entrance doors. Sound is opt-in and starts only on an explicit sound control.
- **Wheel / trackpad / touch swipe** travels through the galleries. Use the eight-point rail or **Exhibition Map** to jump to a room.
- **Drag an artifact** to rotate it; click it or choose **Inspect the Artifact** for the close-up label.
- The label's room-specific action reverses the Chronos escapement, calls the miniature storm, rotates the stair flights, pulses the heart, opens the book, changes the planet's dream, moves the mirror camera into its alternative world, or activates the Origin's room echoes.
- **Arrow keys** change rooms; **Escape** closes panels; **Restart** resets object states and returns to the threshold.
- The interface responds to mobile viewports and touch input, and follows `prefers-reduced-motion`.

## Architecture

- `src/core/scene.js` — renderer, camera, lighting, particle field, adaptive sizing, WebGL fallback and disposal.
- `src/core/camera.js` — keyed camera path with portal dips, focal-length changes and subtle roll.
- `src/core/interaction.js` — raycasting, hover, mouse/touch orbit and click inspection.
- `src/data/exhibitions.js` — room and artifact copy.
- `src/museum/architecture.js` — eight art-directed, open-ended spatial environments, room lights and shared construction utilities.
- `src/museum/transitions.js` — hinged doors and time-synchronized portal transformations.
- `src/museum/artifacts.js` — eight procedural artifact geometries, per-artifact animation, activation and reset.
- `src/museum/mirror-world.js` — low-resolution live render of a separate, moving impossible gallery for the Future Mirror.
- `src/ui/audio.js` — user-initiated Web Audio room tones and filtered-noise textures.
- `src/ui/exhibition.js` — story copy, room rail and exhibition-map rendering.
- `src/main.js` — application wiring, Lenis/ScrollTrigger navigation, cinematic reveals and lifecycle.
- `src/styles.css` — responsive editorial interface and overlays.

The loading bar advances while the eight procedural artifacts are prepared and the scene shaders are warmed; it does not represent remote downloads. The renderer caps pixel ratio, batches repeated book/clock details, uses one moving directional shadow, pauses rendering while hidden, and renders the mirror's alternate world only near that exhibition.

## Verification performed

- `npm run build` succeeds.
- Chromium smoke checks covered WebGL initialization, entrance, room-wheel navigation, raycast selection of the Chronos Clock, and absence of JavaScript errors.
- A UI fallback run exercised all eight room labels and artifact-action buttons, exhibition-map jumps, sound toggle, restart, and a 390px mobile layout with no horizontal overflow.
- The WebGL-enabled headless test environment uses software rendering; it is substantially slower than a hardware browser. Desktop/mobile physical-device performance has not been claimed as exhaustively benchmarked.
