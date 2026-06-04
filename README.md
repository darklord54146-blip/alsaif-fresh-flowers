# Alsaif Fresh Flowers & Wedding Planner

Landing page with **HTML**, **CSS**, **JavaScript**, and a **Node.js / Express** backend.

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000)

For auto-restart on file changes (Node 18+):

```bash
npm run dev
```

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Server health check |
| GET | `/api/services` | List of services |
| GET | `/api/gallery` | Gallery metadata |
| GET | `/api/stats` | Hero statistics |
| POST | `/api/contact` | Submit contact form |

### Contact form example

```bash
curl -X POST http://localhost:3000/api/contact \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Sara\",\"email\":\"sara@example.com\",\"service\":\"wedding\",\"message\":\"Looking for florals in June.\"}"
```

Submissions are saved to `data/inquiries.json` (created automatically).

## Frontend JavaScript

- Sticky header style on scroll
- Scroll spy (active nav link)
- Scroll reveal animations
- Animated hero stats (from API)
- Contact form with validation & toast notifications
- Gallery lightbox (keyboard: ← → Esc)

## Project structure

```
├── index.html
├── styles.css
├── js/main.js
├── server.js
├── assets/
├── data/inquiries.json   (generated at runtime)
└── package.json
```
