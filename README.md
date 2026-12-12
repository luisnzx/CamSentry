<p align="center">
  <img src="assets/logo.png" alt="CamSentry" width="220" />
</p>

# CamSentry

100% local smart motion & zone camera sentry for Windows — no cloud, no subscriptions.

## Features
- **Local Motion Detection:** Adaptive background model that ignores slow lighting changes while tracking real motion with bounding boxes.
- **Interactive Watch & Exclusion Zones:** Click-drag on the live feed to watch only a doorway (`+ Watch`) or mask windows/streets (`+ Ignore`).
- **Multiple Video Sources:** USB Webcams, local MP4/WebM video files, or built-in test simulator.
- **Automatic Local Recording:** Saves PNG snapshots and WebM clips locally with an integrated timeline & video player.
- **Instant Telegram & Discord Alerts:** Sends captured snapshots directly to your Telegram Bot or Discord Webhook.
- **Bilingual UI (ES / EN)** & System Tray Arm/Disarm control.

## Windows executable
Download the latest [`CamSentry` Windows executable](https://github.com/luisnzx/CamSentry/releases/latest) and double-click it. No Node.js or terminal commands are needed to run the portable app.

## Simulation footage
The built-in test feed uses "Simple living room setup with a man walking across the wooden floor" by Cup of Couple via [Pexels](https://www.pexels.com/video/man-walking-in-the-living-room-6632874/), under the [Pexels License](https://www.pexels.com/license/).

## Run
```powershell
npm install
npm start
```

## Build & Test
```powershell
npm test
npm run build
```
