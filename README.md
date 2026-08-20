# FarmTwin — Climate-Resilient Farm Digital Twin

An offline-first **farm digital twin** that fuses soil sensors, weather, satellite
(NDVI), crop stage and farmer records to produce **explainable irrigation, crop,
nutrient and risk advisories** — each with a **confidence score, expected
cost–benefit and the factors that influenced it**. Built for the Climate-Resilient
Farm Digital Twin hackathon.

> Single source of truth is the `FarmState` — a live virtual model of the real
> farm that updates continuously (live simulation) and drives every recommendation.

---

## Key features

- **Digital twin** — soil moisture, pH, NPK, temperature, weather, NDVI and crop
  stage in one continuously-updated model.
- **Explainable advisory engine** — rule-based agronomy + heuristic confidence.
  Every recommendation shows a ranked **factor-weight breakdown**, a **confidence
  ring** and a collapsible **rule trace** (no black box).
- **Cost–benefit** — each action quantifies input cost vs. expected yield benefit
  in ₹/ha and ₹/acre.
- **Multi-crop** — Paddy, Wheat, Maize, Soybean, Cotton, Pulses, each with its own
  optimal moisture / nutrient profile. A **crop switcher** and a **suitability
  panel** (with a "consider switching crop" advisory) are included.
- **Localization** — English, हिंदी, ଓଡ଼ିଆ toggle + **voice read-aloud**
  (Web Speech API) for low-literacy accessibility.
- **Offline-first PWA** — installable, works without network; state + feedback
  persist in IndexedDB with a sync queue and a "Last synced" indicator.
- **Feedback loop** — farmer 👍/👎 + reason feeds a trust score (EMA) that
  modulates future confidence; the system responds to each submission.

---

## Architecture

```
[Simulated sensors / scenario] → [Digital Twin state]
                                       │
                              [Advisory engine (rules + heuristics)]
                                       │
                       [Explainability: factors + confidence + cost-benefit]
                                       │
        ┌──────────────────────────────┼───────────────────────────────┐
   [Web PWA UI]              [Node backend API :8012]          [IndexedDB + sync queue]
   (React + Tailwind)        (/api/advisory, /api/feedback)     (offline-first persistence)
```

The advisory logic lives in `src/engine/` and is shared by **both** the client
(offline fallback) and the backend (online). The frontend calls the backend when
online and transparently falls back to the local engine when offline.

---

## Tech stack

- **Frontend:** Vite + React + TypeScript, Tailwind CSS, Recharts, Zustand,
  react-i18next, vite-plugin-pwa (IndexedDB via `idb`).
- **Backend:** Node (tsx) HTTP API reusing the same engine — CORS-enabled on
  `http://localhost:8012`.

---

## Working demo

**Dashboard** — digital twin snapshot, crop switcher and live suitability ranking.
![Dashboard](assets/dashboard.png)

**Advisory** — recommendations with confidence, factor weights, cost–benefit and
rule trace, plus voice and feedback.
![Advisory](assets/advisory.png)

**Trends** — soil moisture, NDVI and temperature history.
![Trends](assets/trends.png)

**Feedback** — system trust score, acceptance rate and farmer responses.
![Feedback](assets/feedback.png)

---

## Run instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Start the backend (port 8012)

```bash
npm run server
```

Backend endpoints:
- `GET  /health`
- `GET  /api/scenarios`
- `POST /api/advisory`  `{ twin, trust }` → recommendations
- `POST /api/feedback`  `{ entries, trust }` → updated trust

### 3. Start the UI (port 3012)

```bash
npm run dev:ui
```

Open **http://localhost:3012** in a browser.

> Live simulation is **ON by default** — the twin ticks every few seconds so the
> dashboard and trends stay alive. Toggle it from the Dashboard.

### 4. Build / preview (production PWA)

```bash
npm run build
npm run preview
```

The build output is an installable PWA (service worker + manifest) that works
offline.

---

## Project structure

```
src/
  engine/        twin model, scenarios, crops, advisory, cost, trust
  store/         zustand store, IndexedDB persistence, api client, sync queue
  components/    Header, Dashboard cards, RecommendationCard, charts, voice…
  pages/         Dashboard, Advisory, Trends, Feedback
  locales/       en.json, hi.json, od.json
server/          Node backend reusing the engine
assets/          demo screenshots
```

---

## License

MIT — see [LICENSE](LICENSE).
