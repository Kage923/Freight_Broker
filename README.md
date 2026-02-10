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

### Firebase auth (broker portal)

Broker pages (Dashboard, Create Load, Active Loads) require sign-in with **email/password** via Firebase Auth.

1. In [Firebase Console](https://console.firebase.google.com/) create a project (or use an existing one).
2. Enable **Authentication** → **Sign-in method** → **Email/Password** (enable and save).
3. In **Project settings** → **General** → **Your apps**, add a web app if needed and copy the config object.
4. Edit **`public/firebase-config.js`** and replace the placeholder values with your project’s `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`.

After that, visiting any broker page will redirect to the sign-in screen. Use **Create account** to register, then **Sign in**. The driver link flow stays **login-free** for drivers.

- **Broker:** open http://localhost:3000/dashboard.html (or index/track); sign in, then create loads and copy driver links.
- **Driver:** open the secure link (no login). Allow location when prompted; confirm pickup and delivery at the right locations.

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
