# Airport Operations Dashboard

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=flat-square&logo=nodedotjs)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat-square&logo=postgresql)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker)
![WebSocket](https://img.shields.io/badge/WebSocket-Real--time-010101?style=flat-square)

A real-time airport operations monitoring dashboard built as a portfolio project to demonstrate full-stack engineering, WebSocket-driven live updates, and containerised deployment.

---

## Screenshot

> _Add a screenshot here_

---

## Features

- **Live WebSocket updates** — runway, gate, and aircraft status pushed to all clients every 3 seconds
- **Runway monitoring** — 4 runways with status, wind speed, and visibility
- **Gate tracking** — 12 gates across 3 terminals with occupancy, boarding state, and departure times
- **Aircraft tracking** — 6–10 aircraft with tail number, flight number, type, altitude, and status
- **Event log** — live, scrollable log of all state changes persisted to PostgreSQL
- **Connection status** — header indicator with automatic exponential-backoff reconnection
- **Dark ops-center UI** — monospace fonts, color-coded badges, flash animations on updates
- **Graceful degradation** — shows last known state with staleness indicator when offline

---

## Quick Start (Docker)

```bash
git clone https://github.com/lakshya210404/airport-ops-dashboard.git
cd airport-ops-dashboard
cp .env.example .env
docker-compose up --build
```

Open **http://localhost:5173** in your browser.

---

## Manual Setup (without Docker)

### Prerequisites
- Node.js 20+
- PostgreSQL 15 running locally

### Backend

```bash
cd backend
npm install
# Create a .env file (see .env.example)
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend dev server: **http://localhost:5173** (proxies API and WS to port 3001)

---

## Architecture

```
Browser ──── WebSocket (ws://host:3001/ws) ────► Express + ws server
             HTTP  (http://host:3001/api/*)  ──►   │
                                                    ├── Simulation engine (ticks every 3s)
                                                    ├── In-memory state (runways/gates/aircraft)
                                                    └── PostgreSQL  (events log)
```

### WebSocket message flow

| Type | Direction | Description |
|---|---|---|
| `SNAPSHOT` | Server → Client | Full state dump sent on connect |
| `RUNWAY_UPDATE` | Server → Client | Single runway object after mutation |
| `GATE_UPDATE` | Server → Client | Single gate object after mutation |
| `AIRCRAFT_UPDATE` | Server → Client | Single aircraft object after mutation |
| `NEW_EVENT` | Server → Client | New event row (also written to DB) |

---

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/runways` | All runway states |
| GET | `/api/gates` | All gate states |
| GET | `/api/aircraft` | All tracked aircraft |
| GET | `/api/events` | Last 50 events from DB |
| GET | `/api/stats` | Summary stats |

---

## Project Structure

```
airport-ops-dashboard/
├── backend/
│   └── src/
│       ├── index.ts          # Express + HTTP server entry
│       ├── websocket.ts      # WS server + simulation tick
│       ├── simulator.ts      # Data mutation helpers
│       ├── state.ts          # In-memory state store
│       ├── types.ts          # Shared TypeScript types
│       ├── db/
│       │   ├── pool.ts       # Postgres pool + schema init
│       │   └── events.ts     # Event DB queries
│       └── routes/
│           └── index.ts      # REST route handlers
├── frontend/
│   └── src/
│       ├── App.tsx
│       ├── types.ts
│       ├── hooks/
│       │   └── useWebSocket.ts
│       └── components/
│           ├── Header.tsx
│           ├── StatsBar.tsx
│           ├── RunwayStatus.tsx
│           ├── GateStatus.tsx
│           ├── AircraftTracking.tsx
│           └── EventLog.tsx
├── docker-compose.yml
└── .github/workflows/ci.yml
```

---

## Author

**Lakshya Prasad** — [github.com/lakshya210404](https://github.com/lakshya210404)
