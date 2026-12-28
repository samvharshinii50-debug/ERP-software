# ERP Software (Prototype)

A web-based ERP prototype with a **React** front end and a **FastAPI + SQLite** back end. The main working module is **Product Master**, which manages products, pricing, tax details and opening stock.

## Features

**Product Master**
- Add, modify, search and list products
- Blocks duplicate product names (ignores upper and lower case)
- Calculates sale price from purchase cost and profit %, and the reverse
- Validates GST %, HSN code and negative values
- Records unit, package unit, re-order level, expiry date and batch number

**Stock reports**
- Opening and closing stock value, filtered by date and category
- Print preview, PDF download and Word (`.doc`) download

## Project status

| Part | Status |
|---|---|
| Product Master | Working, saved in the database |
| Opening stock report | Working |
| Closing stock report | Shows the same figures as opening stock until purchase and sales screens are built |
| Login | Demo check in the browser only, not real authentication |
| Ledger entry | Screen only, data is not saved |
| Other menu items | Placeholders |

## Tech stack

| Layer | Tools |
|---|---|
| Front end | React 18, Vite 5 |
| Back end | Python, FastAPI, Pydantic |
| Database | SQLite |
| Testing | pytest |

## Getting started

You need **Python 3** and **Node.js 18 or later**.

### 1. Clone the project

```bash
git clone https://github.com/SAMVHARSHINII50-DEBUG/ERP-SOFTWARE.git
cd ERP-SOFTWARE
```

### 2. Start the back end

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # Mac / Linux
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000`, with interactive documentation at `http://localhost:8000/docs`.

### 3. Start the front end

Open a second terminal in the project folder:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

**Demo login:** ID `26AACW01`, password `demo123`

To open the product screen, choose **Data Input → Operations & Inventory Management → Product Master Setup → New Product Ledger**.

If the back end runs on a different port, create a `.env` file in the project folder:

```
VITE_API_URL=http://localhost:PORT
```

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/health` | Check that the server is running |
| GET | `/api/products` | List and search products |
| POST | `/api/products` | Add a product |
| GET | `/api/products/{id}` | Get one product |
| PUT | `/api/products/{id}` | Update a product |
| DELETE | `/api/products` | Delete **all** products |
| GET | `/api/products/name-available` | Check whether a name is free |
| GET | `/api/products/options` | Get the unit list |

## Tests

With the virtual environment active:

```bash
cd backend
python -m pytest
```

## Project structure

```
backend/
  app/
    main.py        API routes
    products.py    Database queries
    schemas.py     Validation rules
    database.py    Table and connection
  tests/           Product tests
src/
  components/      Screens (login, dashboard, product master, stock view)
  api.js           Calls to the back end
  menu.js          Menu structure
  reports.js       Report, PDF and Word output
```

## Planned improvements

- Real login handled by the back end
- Saving ledger entries
- Purchase and sales screens that update closing stock
