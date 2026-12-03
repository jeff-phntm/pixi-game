# Space Shooter: Deep Space Defender

A fast-paced, standalone retro 2D arcade space shooter built with **Angular 18** and **PixiJS v8**. Extracted and enhanced from the original `pixi-arcade` multi-game hub as a dedicated, edge-to-edge shooter experience.

---

## 🎮 Game Features

- **True Responsive Canvas**: The PixiJS v8 stage dynamically scales to 100% of any viewport (desktop widescreen or mobile portrait) with responsive physics boundaries, starfields, and enemy spawn corridors.
- **Wave Progression System**: Face escalating waves of alien scouts, agile zigzag interceptors, and formidable capital dreadnought bosses every 5 waves.
- **Zero GC Object Pooling**: High-performance reusable object pools for bullets and enemy ships to ensure smooth 60fps performance without garbage collection stutter.
- **Dynamic Power-Ups**:
  - 🟢 **Spread Shot**: Triple-beam plasma volley.
  - 🟡 **Rapid Fire**: Quadruple firing cadence.
  - 🔵 **Energy Shield**: Absorbs a lethal impact.
- **Parallax Starfields & Visual FX**: Multi-layered depth starfields, particle engine for fiery explosions and sparks, animated engine thrusters, and boss life bars.
- **Dual Control Schemes**:
  - **Desktop Keyboard**: `WASD` / `Arrow Keys` (Flight), `Space` / `X` / `J` (Fire), `Esc` / `P` (Pause).
  - **Mobile Touch**: Virtual floating joystick + dedicated touch fire button.
- **Signal-Driven Reactive Shell**: Angular 18 standalone components (`GameHost`, `HUD`, `MainMenu`, `PauseMenu`, `ResultScreen`, `VirtualControls`) with signal-based state.
- **Pixel-Art Modular Spaceship**: Powered by Foozle's CC0 Void MainShip pack featuring multi-layer ship hulls with dynamic damage states, animated engine thrusters, rotating energy shields, and plasma projectiles.
- **Local Persistence**: Tracks all-time high score, highest wave reached, and total games played via `localStorage`.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18+ (v20+ recommended)
- **NPM**: v9+

### Installation

```bash
npm install
```

### Development Server

Run the development server on `http://localhost:4200/`:

```bash
npm start
# or
npx ng serve
```

### Production Build

Compile the optimized production bundle to `dist/pixi-shooter-game`:

```bash
npm run build
```

---

## 📁 Project Architecture

```
src/
├── app/
│   ├── components/
│   │   ├── game-host/          # Canvas container & ResizeObserver bridge
│   │   ├── hud/                # Score, Wave, Lives, High score overlay
│   │   ├── main-menu/          # Sector briefing & Mission launch screen
│   │   ├── pause-menu/         # Flight pause overlay
│   │   ├── result-screen/      # Mission failed debrief & high score alert
│   │   └── virtual-controls/   # Mobile joystick & fire button
│   ├── services/
│   │   ├── game-state.ts       # Angular signals coordinating UI & game loop
│   │   └── storage.ts          # LocalStorage high score persistence
│   ├── app.ts                  # Root layout orchestrator
│   └── app.html
├── game/
│   ├── core/
│   │   ├── game.ts             # PixiJS v8 setup & fixed 60Hz ticker accumulator
│   │   ├── input-manager.ts    # Unified keyboard & touch input processor
│   │   └── scene.interface.ts  # Scene contracts & context
│   └── shooter/
│       ├── pool.ts             # Zero-alloc generic object pool
│       ├── shooter-entities.ts # Ship, Bullet, Enemy, PowerUp, Particle models
│       └── shooter.scene.ts    # Space shooter physics, combat, waves, & rendering
└── styles.scss                 # Full-screen zero-scroll arcade theme
```
# pixi-game
# pixi-game
# pixi-game
