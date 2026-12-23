# ERP – React frontend (prototype)

    npm install
    npm run dev      # http://localhost:5173
    npm run build

Demo login: ID `26AACW01`, password `demo123`.

- `src/menu.js` – the full menu tree from the flowcharts
- `src/components/` – Login, Header, Sidebar, Flyouts, Dashboard, LedgerForm
- `src/assets/` – flag, WhatsApp icon and badge cropped from the diagram slide
- Replace the demo password check (Login.jsx) and the "Saved (demo)" message (LedgerForm.jsx) with `fetch()` calls to your Python API.

## Backend
The Python API is in the `backend/` folder - see `backend/README.md`. Start it first (`uvicorn app.main:app --reload`), then `npm run dev`.
