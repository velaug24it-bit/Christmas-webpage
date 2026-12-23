# Christmas Village & Wish Tree

A magical, mobile-first Christmas celebration website where visitors explore a snowy night village, hang ornaments with wishes on a real-time shared 360° Christmas tree, play a gift-catching mini-game, shake an interactive snow globe for fortunes and trivia, count down to December 25, and create shareable Christmas cards.

Powered by **React + Vite + TypeScript + Tailwind CSS + Framer Motion** with an **Express + MongoDB + Server-Sent Events (SSE)** backend (and an automatic browser `localStorage` preview fallback when `MONGODB_URI` is not set).

---

## Features

- **Snowy Night Village (`Village`, `Snowfall`, `House`, `SantaSurprise`)**:
  - HTML5 Canvas falling snow (automatically respects `prefers-reduced-motion`).
  - Twinkling starlight sky, glowing crescent moon, warm cottage windows, and a 5-second **Santa Reindeer Sleigh** flyover with animated HTML5 Canvas fireworks and a **"Happy & Merry Christmas!"** greeting.
  - Jingle Bells Ukulele background song (`MusicToggle`, off by default, streamed cleanly from `public/audio/jingle-bells-ukulele.mp3`).
- **Four Interactive Houses (`Modal`)**:
  1. **Christmas Countdown (`Countdown`)**: Live countdown to December 25 with a special Christmas Day greeting.
  2. **Magic Snow Globe & Festive Trivia (`MagicSnowGlobe`)**: Lazy-loaded interactive glass snow globe with swirling snow, holiday fortunes, mini kindness challenges, and a 5-question Christmas trivia game.
  3. **Catch the Gifts (`GiftGame`)**: Lazy-loaded HTML Canvas mini-game supporting touch drag, on-screen buttons, and keyboard arrows.
  4. **Christmas Card Maker (`CardMaker`)**: Lazy-loaded greeting card studio that saves short-link cards to MongoDB (`?c=...`, with URL-token fallback in Local Preview Mode) so recipients see the personalized card immediately.
- **Real-Time 360° Wish Tree (`WishTree`, `WishForm`, `Ornament`, `WishListModal`)**:
  - Interactive 3D 360-degree rotating tree (auto-turntable, touch/mouse drag-to-spin, **Spin 360°** button, and 0°–360° slider).
  - Visitors choose a name (max 30 chars), wish (max 120 chars), ornament colour, and ornament shape.
  - Real-time updates via **Server-Sent Events** (`/api/wishes/stream`).
  - Fast at scale (renders up to 48 non-overlapping ornaments around the 360° cone with a shuffle toggle, true total wish count, and paginated/searchable **Browse All Wishes** modal).
  - Server-side MongoDB validation, offensive word & URL blocking, 60-second cooldown + max 10 wishes per visitor in `rate_limits`, and admin-only deletion via signed `httpOnly` session cookies.

---

## Folder Structure

```text
christmas-village-wish-tree/
├── server/
│   └── index.mjs                  # Express API, MongoDB driver, SSE real-time stream & cookie auth
├── index.html                     # Entry HTML with festive Google Fonts
├── package.json
├── tailwind.config.js             # Deep navy, warm gold, crimson & pine green theme
├── vite.config.ts                 # Vite config with /api dev proxy
├── .env.example                   # Environment variable template
└── src/
    ├── App.tsx                    # App shell, auth/wish subscriptions, lazy modals & shared card loader
    ├── main.tsx
    ├── index.css                  # Tailwind directives, glassmorphism & reduced-motion rules
    ├── config/
    │   └── villageConfig.ts       # Audience preset ("college" | "friends-family" | "business") & limits
    ├── lib/
    │   └── api.ts                 # Fetch wrapper & backend health/mode detection
    ├── services/
    │   ├── cardsService.ts        # MongoDB short-link greeting card storage & lookup
    │   └── wishesService.ts       # Visitor/Admin auth, SSE live wish sync & paginated reads
    ├── types/
    │   └── village.ts             # Shared TypeScript interfaces
    ├── utils/
    │   ├── cardToken.ts           # URL-safe Base64 encoder/decoder fallback for demo cards
    │   └── moderation.ts          # Length, whitespace, URL spam & offensive word checks
    └── components/
        ├── AdminModal.tsx         # Host/Admin email sign-in & connection status
        ├── CardMaker.tsx          # Lazy-loaded greeting card maker & shared card viewer
        ├── Countdown.tsx          # Live countdown to December 25
        ├── GiftGame.tsx           # Lazy-loaded Catch the Gifts canvas game
        ├── House.tsx              # Snow-capped village cottage button
        ├── MagicSnowGlobe.tsx     # Lazy-loaded interactive snow globe, fortunes & trivia
        ├── Modal.tsx              # Accessible Framer Motion dialog
        ├── MusicToggle.tsx        # Web Audio festive music box toggle (off by default)
        ├── Ornament.tsx           # Custom SVG ornament shapes & drop animation
        ├── SantaSurprise.tsx      # 5s Santa reindeer sleigh flyover & fireworks finale
        ├── Snowfall.tsx           # HTML Canvas snowfall respecting reduced motion
        ├── Village.tsx            # Night sky, Santa surprise, houses & centerpiece tree
        ├── WishForm.tsx           # Wish input & ornament customizer
        ├── WishListModal.tsx      # Searchable & paginated wish browser
        └── WishTree.tsx           # 360° rotating Christmas tree & ornament popover
```

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Configure MongoDB & Admin credentials in `.env`:
   - `MONGODB_URI`: Your **MongoDB Atlas** free M0 connection string (`mongodb+srv://...`) or local MongoDB (`mongodb://127.0.0.1:27017`).
   - `MONGODB_DB_NAME`: Database name (defaults to `christmas_village`).
   - `SESSION_SECRET`: Long random string for signing `httpOnly` visitor and admin cookies.
   - `ADMIN_EMAIL` & `ADMIN_PASSWORD`: Credentials used in **Host -> Sign In as Admin** to delete wishes.
   *(If `MONGODB_URI` is left as the placeholder, the server reports demo mode and the browser uses `localStorage` so you can still preview everything.)*
4. Start both the MongoDB API server and Vite dev server:
   ```bash
   npm run dev
   ```

---

## Production Build & Free-Tier Deployment

1. **Vercel (Recommended — Frontend + Serverless `/api/*`)**:
   - Import the repository in Vercel (`vercel.json` configures Vite + `dist/` + `/api/index.mjs`).
   - Add `MONGODB_URI`, `MONGODB_DB_NAME`, `SESSION_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in **Project Settings -> Environment Variables**.
   - In **MongoDB Atlas -> Network Access**, allow `0.0.0.0/0` so Vercel serverless functions can connect to your cluster.
2. **Standalone Node Host (Render / Railway / Fly.io)**:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Set `NODE_ENV=production` and your `.env` variables.
3. Once hosted on `https://...`, Card Maker links (`?c=...`) are short, clickable, and openable from WhatsApp and mobile browsers anywhere.
