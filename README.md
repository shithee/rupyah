# Rupah

A fast, private expense tracker. Log a spend in seconds and see exactly where your money goes — no sign-up, no backend, nothing leaves your device.

**[rupah.netlify.app](https://rupah.netlify.app)**

![Rupah expense list](screenshots/expenses.png)

## Features

- **One-tap logging** — a keypad-first "Add expense" flow with category, date, and note in a single screen; mark an entry as a refund/credit instead of a spend.
- **Custom categories** — emoji + color, reorderable, add/edit/delete your own on top of the defaults.
- **History & search** — filter by Today / This Week / This Month / All, search notes, grouped by day with daily totals.
- **Analytics** — monthly and yearly views: category breakdown as a donut chart, spend-by-month bar chart, daily average, and a projected month-end total.
- **Budgets** — set a monthly budget and cycle start day; a progress bar shows what's left (or how far over) for the current cycle.
- **CSV export** — download your expenses for a date range as a `.csv`.
- **Device sync, no cloud** — pair two devices with a QR code and sync expenses/categories directly between them over WebRTC. No account, no server in between.
- **Installable PWA** — add it to your home screen and use it offline.
- **Light & dark mode**, responsive from phone to desktop, multi-currency.

## Tech stack

- [React 19](https://react.dev) + [Vite](https://vite.dev) + [React Router](https://reactrouter.com)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Recharts](https://recharts.org) for charts
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app) for the installable/offline app
- `qrcode` + `jsqr` for the peer-to-peer device sync pairing flow
- [lucide-react](https://lucide.dev) for icons
- Data lives entirely in the browser's `localStorage` — there is no backend

## Getting started

```powershell
npm install
npm run dev
```

This starts the dev server (default [http://localhost:5173](http://localhost:5173)).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check-free production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Lint with [Oxlint](https://oxc.rs) |

## Deployment

The app is a static build (`npm run build` → `dist/`) deployed on [Netlify](https://www.netlify.com). `public/_redirects` rewrites every path to `index.html` so client-side routing (React Router) works on a direct/refreshed load of any route.

## Privacy

Rupah doesn't have a server. Expenses, categories, and settings are stored only in your browser's `localStorage`. The only way data moves between devices is the in-app Sync feature, which connects two devices directly (WebRTC) after you pair them with a QR code — nothing passes through or is stored on a third-party server.
