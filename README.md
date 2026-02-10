# Freight Broker MVP — Secure link + GPS-verified pickup/delivery

Prove pickup and delivery using **browser geolocation** and **server-side geofence validation** — no telematics, no driver login.

**Goal:** Make loads **secure and traceable** and keep **everyone accountable and transparent**. Proof only at three moments (link opened, pickup confirmed, delivery confirmed)—no full-time tracking.

## How it works

1. **Broker** creates a load with pickup/delivery coordinates and geofence radius → gets a **secure link**.
2. **Driver** opens the link (no login). Link contains load ID, expiry, and allowed actions.
3. **Link opened** → browser asks for location → one GPS point + timestamp sent to server.
4. **Confirm pickup** → driver taps button → browser sends GPS + timestamp → server checks pickup geofence.
5. **Confirm delivery** → driver taps button → browser sends GPS + timestamp → server checks delivery geofence.

If the driver is outside the geofence, the server rejects the action. This binds the secure link to a location-trusted proof of pickup and delivery.

## Quick start

```bash
cp .env.example .env
# Edit .env: set JWT_SECRET to a long random string (min 32 chars)
npm install
npm run dev
```

- **Broker:** open http://localhost:3000 — create a load, copy the driver link. Use **Track loads** (or `/track.html`) to see all loads and, for each load, status plus GPS events (link opened, pickup confirmed, delivery confirmed) on a map.
- **Driver:** open the link (same device or phone). Allow location when prompted. Confirm pickup when at pickup, then confirm delivery when at delivery.

## Environment

| Variable     | Description |
|-------------|-------------|
| `PORT`      | Server port (default 3000). |
| `JWT_SECRET`| Secret to sign driver links (min 32 chars in production). |
| `BASE_URL`  | Public base URL for driver links (e.g. `https://yourdomain.com`). |

## API (MVP)

- `POST /api/loads` — create load (pickup/delivery lat/lng, radii, optional addresses). Returns `driverLink`.
- `GET /api/driver/load?token=...` — load info for driver page.
- `POST /api/driver/event` — body: `{ token, event: "opened"|"pickup"|"delivery", lat, lng, timestamp }`. Validates geofence for pickup/delivery.

## Tech

- **Backend:** Node, Express, JWT-signed links, in-memory store (replace with DB later).
- **Geofence:** Haversine distance; configurable radius per pickup/delivery.
- **Frontend:** Static HTML/JS; driver page uses Geolocation API and posts events to the API.

## Later versions

- Persist loads in a database.
- Broker dashboard: list loads, see status and GPS timestamps.
- Optional: SMS/email delivery of the secure link.
