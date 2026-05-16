# Realtime Inventory Scanner System

Premium dark-first dashboard (Next.js 15) paired with an Express + Socket.IO backend for **session-based** barcode streaming from mobile browsers (`html5-qrcode`). Inventory is served from a **local JSON catalog** — no paid APIs.

## Features

- **Desktop dashboard**: glassmorphism layout, animated scan feedback, auto-focused barcode field, search/history, product card with image + stock states, Socket.IO status + per-session device counts.
- **Mobile `/mobile`**: camera scanning, animated scan line, vibration + sound + burst animation, instant emit to the paired desktop session.
- **Sessions**: desktop generates a short code + QR (join URL). Multiple scanners can join the same session.
- **Quality-of-life**: duplicate scan suppression, timestamps in history, toasts, dark/light toggle, reconnect affordances, Web Audio feedback.

## Prerequisites

- Node.js **20+** (LTS recommended)
- Phone and PC on the **same Wi‑Fi** for mobile testing

## Quick start (localhost)

```bash
cd BARCODE
npm install
npm run dev
```

- Web: [http://localhost:3000](http://localhost:3000)
- API + Socket.IO: [http://localhost:3001](http://localhost:3001)

Copy **`.env.example`** to **`.env`** in the repo root for the Express server, and copy **`web/.env.example`** to **`web/.env.local`** for Next.js public variables (`NEXT_PUBLIC_*` are inlined at dev/build time in the `web` workspace).

## Local network setup (phone → PC)

1. Find your PC’s LAN IPv4 (e.g. `192.168.1.42` on Windows: `ipconfig`).
2. Create `.env` (root) with **all three** URLs pointing at that IP (see `.env.example` comments).
3. Restart `npm run dev`.
4. On the phone, open `http://<PC-IP>:3000/mobile?session=<CODE>` from the QR, or enter the session code manually.
5. Ensure the firewall allows inbound **3000** (Next) and **3001** (Express/Socket.IO).

The Express server binds to **`0.0.0.0`** so it accepts LAN connections.

## Mobile testing checklist

- Grant **camera** permission when prompted.
- Prefer **Chrome** on Android; **Safari** on iOS (HTTPS may be required on some networks for camera — on pure LAN HTTP usually works for local dev).
- If the scanner connects but inventory lookup fails, verify **`NEXT_PUBLIC_API_URL`** matches the host the **phone** can reach (same IP as the socket URL).

## Mock barcodes

See `server/data/inventory.json` for sample EANs, e.g. `8901234567890`, `012345678905`, `1111111111111`.

## Scripts

| Command        | Description                              |
| -------------- | ---------------------------------------- |
| `npm run dev`  | Runs API (3001) + Next dev (3000)        |
| `npm run build`| Builds server (`tsc`) + Next production  |
| `npm run start`| Runs production builds (both workspaces) |

## Project structure

```
BARCODE/
├── server/                 # Express REST + Socket.IO
│   ├── data/inventory.json # Mock catalog
│   └── src/
├── web/                    # Next.js 15 App Router
│   └── src/
│       ├── app/            # Routes: /, /mobile
│       ├── components/
│       ├── hooks/
│       ├── lib/
│       └── store/          # Zustand
├── .env.example
└── package.json            # npm workspaces + concurrently
```

## Tech stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion, Zustand, Sonner, `html5-qrcode`, `socket.io-client`, `qrcode.react`.
- **Backend**: Node.js, Express, Socket.IO, CORS (LAN-friendly), `dotenv`.

## License

MIT — use freely in portfolios and internal tools.
