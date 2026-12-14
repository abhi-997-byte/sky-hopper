# SKY HOPPER

<p align="center">
  <img src="public/og-image.png" alt="SKY HOPPER — A little flight. A big adventure." width="100%" />
</p>

<p align="center">
  <strong>A little flight. A big adventure.</strong><br />
  A polished, responsive 2D endless-flying arcade game built with React, TypeScript, and HTML5 Canvas.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Canvas-2D-EF7D32" alt="HTML Canvas 2D" />
  <img src="https://img.shields.io/badge/Platform-Web-0A7EA4" alt="Web" />
</p>

---

## Overview

**SKY HOPPER** is a browser-based arcade game built around a simple challenge: keep your flying character in the air, pass through obstacle gaps, and beat your personal best.

The project combines a custom TypeScript game engine with a React interface. The game world is drawn on an HTML5 Canvas, while React renders the intro, start screen, live HUD, pause screen, milestone celebrations, and game-over experience. The gameplay is designed to work across desktop and mobile viewports, with keyboard, pointer, and touch input.

Unlike a basic canvas demo, SKY HOPPER includes a progressive difficulty system, carefully tuned movement physics, collision handling, particle effects, persistent achievements, custom medal artwork, and an original procedurally generated soundtrack and sound effects.

## Features

### Gameplay

- **Endless-flying arcade loop:** control the bird-like character and navigate through continuously generated obstacles.
- **Responsive flap controls:** tap, click, or press a keyboard key to apply an upward movement impulse.
- **Progressive difficulty:** obstacle speed and gap size adjust as the score increases, using a gradual difficulty curve.
- **Collision and scoring system:** obstacles are checked for collisions and each successfully passed obstacle is scored once.
- **Responsive game world:** the canvas adapts to the browser viewport while preserving the game's logical proportions.
- **Pause and resume:** pause manually or resume from the pause screen; gameplay also pauses when the browser tab becomes hidden.

### Achievements and progression

SKY HOPPER awards three medal tiers as the player reaches score milestones:

| Score | Medal | Achievement |
|---:|---|---|
| 20 | Bronze | Bronze achieved |
| 50 | Silver | Silver achieved |
| 100 | Diamond | Diamond achieved |

- Animated milestone notifications appear during a run.
- The game tracks the highest medal unlocked.
- Personal best score and highest medal are saved in browser `localStorage`.
- The game-over screen displays the current score, best score, medal earned, and the next milestone hint.

### Visual and audio experience

- Custom Canvas-rendered sky backgrounds, layered clouds, distant birds, and scenery.
- Animated character movement, obstacle details, particles, score effects, and impact feedback.
- Custom-designed intro, logo, HUD, pause, and game-over interfaces.
- Original background music generated through the Web Audio API. The arrangement is an eight-bar loop at 100 BPM.
- Procedurally synthesized gameplay sound effects, including flap, scoring, button, collision, and achievement sounds.
- Reduced-motion preferences are considered in key animation paths.

### Browser and mobile experience

- Desktop keyboard and mouse support.
- Mobile touch and pointer support.
- Responsive canvas sizing and device-pixel-ratio scaling.
- Browser tab visibility handling to avoid leaving an active game running in a hidden tab.
- Web app manifest, favicon set, Apple touch icon, and social preview artwork.

## Controls

| Action | Control |
|---|---|
| Start from the title screen | Click **PLAY NOW**, press `Space`, or press `Enter` |
| Make the character flap | Tap or click the game canvas, press `Space`, or press `Arrow Up` |
| Pause / resume | Press `P` or `Esc`; use the on-screen pause and resume buttons where available |
| Restart | Press `R` while paused or on the game-over screen, or use the restart button |
| Return to the title screen | Select **MAIN MENU** from the pause or game-over screen |

**Gameplay tip:** short, well-timed taps are easier to control than holding a key. Watch the next obstacle gap and make small adjustments to keep the character aligned.

## How a game session works

1. The intro animation appears when the page is opened normally.
2. Select **PLAY NOW** to enter the ready state.
3. The first tap, click, or flap key starts the run.
4. Pass through obstacle gaps to increase the score. The game gradually becomes more challenging.
5. Reach 20, 50, and 100 points to unlock Bronze, Silver, and Diamond milestones.
6. A collision ends the run. Review the score and achievements, then play again or return to the menu.

## Tech stack

| Technology | Purpose |
|---|---|
| **React 19** | UI composition and game screens |
| **TypeScript** | Typed application and game-engine logic |
| **HTML5 Canvas 2D** | Real-time game rendering |
| **Vite 8** | Local development server and production build |
| **Tailwind CSS 4** | Utility-based styling through the Vite plugin |
| **Motion** | UI animation support |
| **Lucide React** | Icon library |
| **Web Audio API** | Runtime music and sound-effect synthesis |
| **Browser localStorage** | Local best-score and medal persistence |
| **Node.js test runner** | Existing game-logic and physics tests |

## Architecture

The project separates the real-time game simulation from the React presentation layer. `GameEngine` owns the game state and coordinates the player, obstacles, background, particles, scoring, medals, and audio. React receives HUD snapshots and displays the appropriate interface for the current game state.

```mermaid
flowchart TD
    A[Browser] --> B[React Application]
    B --> C[GameCanvas]
    B --> D[React UI Screens]
    C --> E[GameEngine]
    E --> F[Player Physics]
    E --> G[Obstacle Manager]
    E --> H[Background Renderer]
    E --> I[Particle System]
    E --> J[Scoring and Medal System]
    E --> K[Audio Manager]
    J --> L[Browser localStorage]
    E --> M[HUD Snapshot Callback]
    M --> B
```

### Game states

The engine manages the following main states:

| State | Description |
|---|---|
| `MENU` | Displays the title screen and best score |
| `READY` | Shows the ready prompt before the first flap |
| `PLAYING` | Runs physics, obstacles, scoring, and effects |
| `PAUSED` | Suspends the active run until the player resumes or restarts |
| `GAME_OVER` | Shows the final score and medal results |

### Rendering and simulation

- A single `requestAnimationFrame` loop drives the Canvas renderer.
- The simulation uses a fixed time step to keep physics behavior consistent across different frame rates.
- Canvas backing resolution is scaled for the viewport and device pixel ratio.
- The engine is kept separate from React re-renders so HUD updates do not recreate the game loop.

## Getting started

### Prerequisites

- Node.js and npm installed.
- A modern browser with HTML5 Canvas and Web Audio API support.

Use a Node.js release compatible with the Vite 8 version declared in `package.json`.

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd sky-hopper-main
```

Replace `<your-repository-url>` with the URL of your GitHub repository.

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite. The development script is configured to use port `3000`.

### 4. Create a production build

```bash
npm run build
```

The optimized production files are generated in the `dist/` directory.

### 5. Preview the production build locally

```bash
npm run preview
```

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server on port 3000 |
| `npm run build` | Builds the app for production into `dist/` |
| `npm run preview` | Serves the production build locally for verification |
| `npm run lint` | Runs the TypeScript compiler in no-emit mode (`tsc --noEmit`) |

### Run the existing physics tests

The repository includes a Node.js test-runner suite in `src/game/physics.test.ts`. After installing dependencies, run it with:

```bash
node --import tsx --test src/game/physics.test.ts
```

The tests cover the difficulty curve, player physics, safe obstacle gaps, collision boundaries, obstacle scoring, responsive world sizing, music-sequence data, medal milestones, and the defeat animation. There is currently no dedicated `npm test` script in `package.json`.

## Project structure

```text
sky-hopper-main/
├── public/
│   ├── apple-touch-icon.png
│   ├── favicon.*
│   ├── icon-192x192.png
│   ├── icon-512x512.png
│   ├── og-image.png
│   └── site.webmanifest
├── src/
│   ├── components/
│   │   ├── ArcadeIcons.tsx
│   │   ├── CelebrationOverlay.tsx
│   │   ├── GameCanvas.tsx
│   │   ├── GameHUD.tsx
│   │   ├── GameOverScreen.tsx
│   │   ├── IntroOverlay.tsx
│   │   ├── MedalArt.tsx
│   │   ├── PauseScreen.tsx
│   │   ├── StartScreen.tsx
│   │   └── TitleLogo.tsx
│   ├── game/
│   │   ├── AudioManager.ts
│   │   ├── Background.ts
│   │   ├── BackgroundMusic.ts
│   │   ├── GameEngine.ts
│   │   ├── GameSettings.ts
│   │   ├── Medals.ts
│   │   ├── Obstacles.ts
│   │   ├── Particles.ts
│   │   ├── Player.ts
│   │   ├── Storage.ts
│   │   ├── physics.test.ts
│   │   └── types.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── .gitignore
├── index.html
├── metadata.json
├── netlify.toml
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Configuration and integrations

### Environment variables

The current game does **not** require an API key or environment variable to run locally. The `.env.example` file contains `GEMINI_API_KEY` and `APP_URL` entries associated with an AI Studio deployment template, but the current application source does not call the Gemini API or read these variables as part of gameplay.

Do not add real credentials to the repository. If an external service is introduced in a future version, configure its secrets through the hosting provider's environment-variable settings and keep private keys out of client-side code.

### Data and persistence

- Best score is stored in the browser using `localStorage`.
- Highest medal tier is also stored in `localStorage`.
- Progress is local to the current browser profile and device; there is no account system, cloud save, or online leaderboard in the current implementation.
- Clearing browser site data may remove locally saved progress.

### Audio behavior

The soundtrack and sound effects are synthesized at runtime with the Web Audio API; separate music or sound files are not required. Some browsers restrict audio autoplay, so music may become audible only after the first user interaction. The current interface does not include an in-game mute or volume control.

## Deployment

The repository includes a `netlify.toml` configuration for static deployment on Netlify.

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Publish directory | `dist` |

### Deploy with Netlify

1. Push the project to a Git provider supported by Netlify.
2. In Netlify, create a new site and import the repository.
3. Confirm the build command is `npm run build` and the publish directory is `dist`.
4. Deploy the site.

The included Netlify redirect rule sends application paths to `index.html`, which supports the app's single-page frontend routing behavior.

You can also deploy the generated `dist/` directory to another static hosting provider that supports serving a Vite production build.

## Current scope and limitations

To keep the project description accurate, the current implementation should be understood as a client-side arcade game prototype/application:

- No backend server or database is required for gameplay.
- No user accounts, cloud-synced scores, or global leaderboard are implemented.
- Gemini AI is not currently integrated into the gameplay, even though a Gemini variable and related packages appear in the project configuration.
- Scores and medal progression are saved only in the browser's local storage.
- Audio playback depends on browser support and autoplay policy; there is no in-game volume setting at present.
- The repository includes a web app manifest and mobile metadata, but no service worker or offline-caching implementation is present.

## Contributing

Contributions and suggestions are welcome. A typical workflow is:

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Make focused changes and add or update tests where appropriate.
4. Run `npm run lint`, `npm run build`, and the physics test command.
5. Commit your changes and open a pull request with a clear description.

Please keep gameplay logic inside `src/game/` where possible, and keep presentation components inside `src/components/`. This separation helps prevent UI changes from unintentionally affecting the simulation loop.

## Credits

The in-game creator credit identifies **Punit Behera**. The project includes original game visuals, custom medal artwork, and procedurally generated audio implemented in the codebase.

## License

No `LICENSE` file is included in the supplied repository. Add a license file before publishing the project with explicit permissions for reuse, modification, or redistribution.

---

<p align="center">
  <strong>SKY HOPPER</strong><br />
  <em>A little flight. A big adventure.</em>
</p>
