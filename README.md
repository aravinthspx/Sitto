<div align="center">

# 🪑 SITTO — Space Hub

### Find a seat before the bell.

Book seats in campus labs, libraries and reading halls, live and in 3D. Then walk in with a QR pass.

[![Live demo](https://img.shields.io/badge/Live%20demo-sitto--self.vercel.app-2E4BFF?style=for-the-badge&logo=vercel&logoColor=white)](https://sitto-self.vercel.app)
[![API health](https://img.shields.io/badge/API-health%20check-3CCB74?style=for-the-badge&logo=render&logoColor=white)](https://sitto-api.onrender.com/health)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38BDF8?logo=tailwindcss&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?logo=flask&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-3ECF8E?logo=supabase&logoColor=white)
![Remotion](https://img.shields.io/badge/Demo%20video-Remotion-0B84F3)

<br/>

<img src="docs/screenshots/dashboard.jpg" alt="SITTO dashboard" width="900"/>

**[Features](#-features)** ·
**[Tour](#-take-the-tour)** ·
**[Mobile](#-on-your-phone)** ·
**[How it works](#-how-it-works)** ·
**[Run it locally](#-run-it-locally)** ·
**[Project layout](#-project-layout)**

</div>

> [!NOTE]
> The screenshots below use **fictional demo data**. You can sign in to the live demo with any email address. It runs on free hosting, so the first request after a quiet spell can take up to a minute while the API wakes up.

---

## ✨ Features

| | Feature | What it does |
|:-:|---|---|
| 🗺️ | **Live campus map** | Drill down from campus to building, floor and room, with free-seat counts on every card |
| 🧊 | **3D seat map** | Drag to spin the room, zoom in and tap a green seat. Switch to a flat top view at any time |
| 🎨 | **Colour-coded seats** | 🟩 free · 🟨 reserved · 🟥 taken, refreshed automatically |
| ⏱️ | **Fast booking** | Pick a day (today plus the next 3), a start time and 1, 2 or 3 hours, for up to 4 seats |
| 🎟️ | **QR pass** | Every booking gets a QR pass. Scan it at the door to check in |
| 🛡️ | **SeatSure™** | No check-in within 15 minutes? The seat is released for someone else |
| 🔔 | **Phone notifications** | Web-push reminders before check-in and when a booking changes |
| 📊 | **Admin console** | Live occupancy, a daily review, a QR scanner and campus-wide filters for staff |
| 🕒 | **Live campus clock** | Always shows campus time (IST), so slots never drift with the visitor's time zone |

---

## 🧭 Take the tour

<details open>
<summary><b>1 · Sign in and see what's free</b></summary>
<br/>

The dashboard shows the campus clock, how many seats are free right now and your next booking.

<img src="docs/screenshots/dashboard.jpg" alt="Dashboard" width="850"/>
</details>

<details>
<summary><b>2 · Pick a building, a floor and a room</b></summary>
<br/>

| Campus | Building | Floor |
|:-:|:-:|:-:|
| <img src="docs/screenshots/campus.jpg" alt="Campus buildings" width="280"/> | <img src="docs/screenshots/building.jpg" alt="Floors in a building" width="280"/> | <img src="docs/screenshots/floor.jpg" alt="Rooms on a floor" width="280"/> |

</details>

<details open>
<summary><b>3 · Spin the room in 3D and tap a seat</b></summary>
<br/>

<p align="center">
  <img src="docs/screenshots/seat-map-spin.gif" alt="Dragging the 3D seat map" width="640"/>
</p>

<img src="docs/screenshots/seat-map-3d.jpg" alt="3D seat map with booking panel" width="850"/>
</details>

<details>
<summary><b>4 · Choose a time and confirm</b></summary>
<br/>

<img src="docs/screenshots/booking.jpg" alt="Booking summary ready to confirm" width="850"/>
</details>

<details>
<summary><b>5 · Get your QR pass and check in</b></summary>
<br/>

| QR pass | My reservations |
|:-:|:-:|
| <img src="docs/screenshots/qr-pass.jpg" alt="QR pass" width="420"/> | <img src="docs/screenshots/reservations.jpg" alt="My reservations" width="420"/> |

</details>

<details>
<summary><b>6 · Staff: the admin console</b></summary>
<br/>

<img src="docs/screenshots/admin.jpg" alt="Admin console" width="850"/>
</details>

---

## 📱 On your phone

The whole app works on a phone, including dragging the 3D map with a finger.

<p align="center">
  <img src="docs/screenshots/mobile-dashboard.jpg" alt="Mobile dashboard" width="190"/>
  &nbsp;
  <img src="docs/screenshots/mobile-seat-map.jpg" alt="Mobile 3D seat map" width="190"/>
  &nbsp;
  <img src="docs/screenshots/mobile-booking.jpg" alt="Mobile booking" width="190"/>
  &nbsp;
  <img src="docs/screenshots/mobile-qr-pass.jpg" alt="Mobile QR pass" width="190"/>
</p>

---

## ⚙️ How it works

```mermaid
flowchart LR
    U(["🎓 Student / 🧑‍💼 Admin"]) -->|browser or phone| FE["React SPA<br/>(Vercel)"]
    FE -->|REST /api| API["Flask API<br/>(gunicorn on Render)"]
    API -->|service role| DB[("Supabase<br/>Postgres + Auth")]
    SCH["⏰ SeatSure scheduler<br/>check-in timers · data purge"] --> DB
    SCH -->|web push| U
    API -.-> SCH
```

```mermaid
sequenceDiagram
    actor S as Student
    participant App as SITTO app
    participant API as Flask API
    participant SS as SeatSure
    S->>App: Pick room, seat, time
    App->>API: POST /reservations
    API-->>App: Booking + QR pass
    SS-->>S: 🔔 Reminder before start
    S->>App: Scan QR at the door
    App->>API: Check in
    alt No check-in within 15 min
        SS->>API: Release the seat
    end
```

<details>
<summary><b>Tech stack</b></summary>
<br/>

| Layer | Tools |
|---|---|
| Frontend | React 19, React Router 7, Vite 8, Tailwind CSS 4, lucide-react, qrcode.react, jsQR |
| Backend | Flask 3.1, Flask-Limiter, Flask-Cors, PyJWT, pywebpush, schedule, gunicorn |
| Data and auth | Supabase (Postgres with row-level security, Supabase Auth) |
| Hosting | Vercel (frontend), Render (API and scheduler), a GitHub Actions keep-alive ping |
| Demo video | Remotion 4, Playwright captures, Kokoro TTS voice-over |

</details>

---

## 🚀 Run it locally

<details open>
<summary><b>Option A: frontend only, with mock data (no backend needed)</b></summary>
<br/>

```bash
cd frontdend
npm install
cp .env.example .env.local      # then set VITE_USE_MOCK_DATA=true
npm run dev
```

Open http://localhost:5173 and sign in with any email and password. The demo path is **CSE Block → Floor 3 → Computer Lab 4**.
</details>

<details>
<summary><b>Option B: full stack (Flask API + Supabase)</b></summary>
<br/>

**1. Backend**

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate           # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env             # fill in SUPABASE_URL, SUPABASE_KEY, SUPABASE_JWT_SECRET, ...
python run.py                    # http://127.0.0.1:5000
```

Run `backend/app/database/schema.sql` in the Supabase SQL editor first. Seed data is in `seed.sql` and `demo_seed.sql` in the same folder.

**2. Frontend**

```bash
cd frontdend
npm install
cp .env.example .env.local       # VITE_USE_MOCK_DATA=false, VITE_API_BASE_URL=http://127.0.0.1:5000/api
npm run dev
```

> [!IMPORTANT]
> Never commit `.env` files, and never put the Supabase service-role key in the frontend.
</details>

<details>
<summary><b>Run the tests</b></summary>
<br/>

```bash
cd backend
pytest tests
```

</details>

<details>
<summary><b>Deploy</b></summary>
<br/>

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for the Vercel + Render + Supabase setup and the go-live checklist, and **[SECURITY.md](SECURITY.md)** for the security model.
</details>

<details>
<summary><b>Make the demo videos</b></summary>
<br/>

Everything for the landscape demo (1920×1080) and the vertical Short (1080×1920) is in [`demo-video/`](demo-video/):

```bash
cd demo-video/remotion
npm install
npm run render         # landscape demo  -> out/sitto-demo.mp4
npm run render-short   # vertical Short  -> out/sitto-short.mp4
```

The scene-by-scene timeline is in [`demo-video/script/SHORT_TIMELINE.md`](demo-video/script/SHORT_TIMELINE.md).
</details>

---

## 🗂️ Project layout

```text
.
├── frontdend/          React + Vite single-page app
│   └── src/pages/      Dashboard, Campus, Building, Floor, Space (3D map), Pass, Check-in, Admin…
├── backend/            Flask API
│   ├── app/routes/     auth · campus · reservations · seatsure · notifications · push · admin
│   ├── app/database/   schema.sql, seed data
│   ├── scheduler.py    SeatSure timers and data-retention purge
│   └── tests/          pytest suite
├── demo-video/         Remotion project for the demo video and the Short
├── docs/               Project report and README screenshots
├── render.yaml         Render blueprint (API + scheduler)
├── DEPLOYMENT.md
└── SECURITY.md
```

---

<div align="center">

Made for SRM KTR campus · <a href="#-sitto--space-hub">Back to top ↑</a>

</div>
