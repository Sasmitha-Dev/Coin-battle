# Coin Battle — Esports Betting Arena & Gaming Community

**Coin Battle** is a responsive esports wagering and community prediction web application built with React, Vite, Framer Motion, and Supabase. Players can back live esports matches, organize custom 1v1 or squad wagers, manage teams, climb the community leaderboard, and top up coins via bank transfer verification.

---

## Features

- **Esports Bet Arena (`/matchmaking`)**: Filter live pools and open wagers by game, status (`Live Now`, `Open Wagers`, `Upcoming`), or search query. Includes live pool odds bars, match discussion threads, and interactive bet slips (`BetSlipModal`).
- **Custom Bet Creation (`CreateBetModal`)**: Launch community prediction pools or head-to-head 1v1/squad wagers with configurable min/max coin stakes.
- **Supported Games & Visuals**: Branded icon tiles (`GameIcon`) and custom cover banners (`public/games/`) for **Valorant**, **Counter-Strike 2**, **League of Legends**, **Rocket League**, **Apex Legends**, and **Fortnite**.
- **Hero & 3D Coin (`Hero`)**: Interactive 3D metallic spinning coin, live pool statistics, and featured matches.
- **Player Dashboard (`/dashboard`)**: Editable player profile, win/loss analytics, active wagers, and transaction history.
- **Squad Management (`/team`)**: Rename your squad, manage active roster roles, and invite players.
- **Community Lounge & Leaderboard (`/community`)**: Post game-tagged updates, like community posts, and track top earners.
- **Coin Store & Daily Drop (`/store`)**: Claim a daily +250 coin bonus or submit bank transfer receipts for admin verification.
- **Authentication & Intro Animation (`/login`)**: Player sign-in/sign-up with a **Coin Battle** intro animation (`LoginIntroOverlay`) transitioning to the Dashboard.
- **Admin Portal (`/admin`)**: Login-only administrator dashboard for verifying bank payment receipts, settling match outcomes, and managing player balances/bans.

---

## Tech Stack

- **Frontend**: React 19, Vite 8, React Router DOM 7
- **Animations & Icons**: Framer Motion, Lucide React
- **Backend / Database**: Supabase (`@supabase/supabase-js`, schema in `supabase_schema.sql`)
- **Typography**: Orbitron, Rajdhani, Inter, and JetBrains Mono (Google Fonts)

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm

### Installation & Development

```bash
# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

The app will be available at `http://localhost:5173/`.

### Production Build & Linting

```bash
# Build for production
npm run build

# Run ESLint
npm run lint

# Preview production build
npm run preview
```

---

## Project Structure

```text
Coin-battle/
├── public/
│   └── games/              # Game cover banner images (valorant, cs2, lol, rocket-league, apex, fortnite)
├── src/
│   ├── components/         # Navigation (Liquid Glass), Footer, BackgroundFX, GameIcon, LoginIntroOverlay, Modals
│   ├── context/            # EconomyContext & useEconomy hook (wallet, bets, auth, admin actions)
│   ├── data/               # seedData.js (supported games, initial matches, leaderboard)
│   ├── views/              # Hero, Matchmaking, Dashboard, Community, TeamManagement, CoinStore, AuthPage, AdminPortal, ResultsEngine
│   ├── App.jsx             # Router & layout shell
│   ├── index.css           # Design tokens, responsive grids, buttons, and 3D coin styles
│   └── supabaseClient.js   # Supabase client configuration
├── supabase_schema.sql     # Database schema for profiles, bets, transactions, and payment requests
└── package.json
```
