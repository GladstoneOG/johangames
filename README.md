# GLADSTONEOG // Toybox Turntable Web Games Portal

A zero-build, whimsical, Awwwards-inspired interactive portal for 14 browser-native multiplayer games & WebAssembly ports by **GladstoneOG / Johansans999**.

## Highlights

- **3D Collectible Cartridge Turntable (`carousel.js`)**: Pure trig + spring-inertia 3D carousel with drag/flick, mousewheel, touch-swipe, holographic foil sheen on the active cartridge, and zero per-frame DOM layout reads.
- **WebGL2 Liquid Cursor Reveal (`liquid.js`)**: Custom fragment shader metaball cursor trail that melts the sunlit cream paper layer to reveal the active game's color world, with automatic Canvas 2D fallback and idle GPU sleep.
- **Agentic Build Intro (`app.js`)**: Playful sprite cursors (`ART.BOT`, `NET.SYNC`, `SFX.POP`) assemble the stage on load (replayable anytime via `✦ BUILD`).
- **Spin Random Roulette & Live Keycaps**: Click **🎲 SPIN RANDOM** for a ticking roulette spin + confetti burst, or press real keyboard keys (`WASD`, `SPACE`, etc.) to light up the active game's keycaps.
- **Instant Discovery**: Switch between **ALL / VERSUS / CO-OP**, open **ALL GAMES (`G`)**, or jump anywhere via **Quick Launch (`⌘K`)**.

## Deploying (Zero Build Step)

### Cloudflare Pages
```bash
npx wrangler pages deploy . --project-name johangames
```

### Vercel
```bash
npx vercel --prod
```
