# CARDIFY Frontend

Static frontend for **CARDIFY – Digital Business Card Generator**, built with plain HTML, CSS, and modern JavaScript (ES6+).

## Features

- 33 built-in business card templates with category filters
- Live card preview (front and back flip card)
- Custom colors, fonts (including Khmer fonts), corners, photo shape/fit, and QR code
- Profile photo / logo upload with automatic resizing
- Print-ready 3.5 × 2 in PDF download
- Account registration, login, card management (`My Cards`), and admin dashboard
- Works in both **Backend API mode** and **local browser demo mode**

## Local Development

Start a local static server from this folder:

```bash
npx --yes http-server -p 3000
```

Open `http://localhost:3000`.

## Configuring Backend Mode (Production)

Edit `config/config.js` before deploying:

```js
window.CARDIFY_API_URL = 'https://your-api.example.com'; // No trailing /api
window.CARDIFY_USE_BACKEND = true;
```

Make sure the backend's `FRONTEND_ORIGIN` matches the exact deployed frontend origin (including `https://`, without a trailing slash).

### Demo Mode (No Backend)

Leaving `CARDIFY_USE_BACKEND = false` stores accounts and cards only in the current browser's `localStorage`.

For a local-only demo admin account, run in the browser developer console before registering/logging in:

```js
localStorage.setItem('cardify:demoAdminEmail', 'admin@example.com');
```

> Demo admin grants no backend privileges. For production, promote an account directly in the backend MySQL database.

## Custom Templates Note

Custom templates created from the Admin Dashboard are stored in the current browser's `localStorage` and are not yet persisted on the backend server.

## Testing

Run the automated tests with Node.js (`>=20`):

```bash
node --test
```

## Deploying

This frontend is pure static HTML/CSS/JS with no build step. Deploy the repository root to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, or Nginx), after updating `config/config.js` to point to your live backend URL.

## Team

- **Project:** CARDIFY – Digital Business Card Generator
- **Team Leader:** Veasna TOUCH (Kevin)
- **Class:** WEP-C 2027 – Passerelles Numériques Cambodia
- **Team Members:** Sotheany HOU (FRONT-END), Soklin CHORK (BACK-END)
