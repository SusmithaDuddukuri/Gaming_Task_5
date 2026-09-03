# BlockForge — Logic Puzzle Arcade

BlockForge is a browser puzzle arcade centered on a playable signal-routing puzzle. Tap tiles to rotate their paths, connect the source to the target, and finish with as few moves and seconds as possible.

## Features
- Campaign with 24 progressively harder rooms
- Daily Shift and Endless modes
- Real puzzle board with rotation, connectivity validation, score, stars and timer
- Undo, hint and restart controls
- Local progress: callsign, level, best score, coins, streak, stars and hints
- Player, Host and Moderator profile roles
- Rankings, achievements and player statistics
- Four appearance themes and sound preference
- Responsive desktop/tablet/mobile layout
- Hand-authored inline SVG interface icons and geometric puzzle artwork
- No credentials, API keys, private data or third-party proprietary assets

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

Open the local Vite URL shown in the terminal.

## Production build

```bash
npm run build
npm run preview
```

## Controls
- Mouse/touch: tap a puzzle tile to rotate it clockwise.
- Undo: revert the last move.
- Hint: automatically nudges a tile and consumes one hint.
- Restart: creates a fresh board for the current room.
- Leave: returns to the arcade home.

## Data
Progress is intentionally stored in browser localStorage. There is no account backend and no secret data is required to run the application.

## Interaction update
- Drag-and-drop block placement for mouse and touch input.
- Click placement remains available as an accessible fallback.

## Theme update
- The interface intentionally supports only Dark and Light modes.

## Help update
- Added How to play and About navigation pages.
