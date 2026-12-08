# TATA IPL 2027 Multiplayer Auction Simulator

Real-time multiplayer IPL 2027 Auction platform built with React, TypeScript, Tailwind CSS, Vite, and Node.js WebSockets (`ws`).

## Features
- **Host / Creator Room System**:
  - Creator opens a room as Admin/Host without claiming a team initially (can optionally claim an open team later inside the lobby).
  - Shareable Room Code & Invite Link (`/?room=CODE`), with optional **Admit / Decline** approval for incoming members.
- **5-Minute Trade Window → Retain Page (Max 6 Players) → Request Auction**:
  - **Trade Page (5:00 Timer)**: Teams swap players from their 25-player franchise rosters via Trade Requests before retention.
  - **Retain Page**: Each team retains up to 6 players (Capped: `₹18 / ₹14 / ₹11 Cr`; Uncapped: `₹4 Cr`). Retained players are locked out of the auction; all unretained players enter the auction pool.
  - **Auction Request Gate**: Admin starts the auction once all joined teams submit **Request for Auction**.
- **100% Manual Bidding & Category Sets**:
  - Zero AI/automatic bidding — joined managers bid manually from their purse using official IPL increments (`+₹5L`, `+₹10L`, `+₹20L`, `+₹25L`).
  - Category Set launcher: **Marquee**, **Capped/Uncapped Batters**, **Capped/Uncapped Bowlers**, **Capped/Uncapped All-Rounders**, **Capped/Uncapped Wicketkeepers**.
- **Min 18 / Max 25 Eligibility & Post-Auction Lineup Builder**:
  - Tracks minimum 18 players (`₹30L/slot` purse reserve), marks teams with `< 18` players as Ineligible, and provides a **Playing XI (max 4 Overseas) + Impact Sub + Captain** builder with CSV export.

## Run Locally
```bash
npm install
npm run build
npm run server
```
Then open `http://localhost:3001` (or run `npm run dev` + `npm run server` in two terminals for hot reload on `:5173`).

## Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: TATA IPL 2027 Multiplayer Auction"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```
