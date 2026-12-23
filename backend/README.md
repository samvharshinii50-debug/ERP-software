# ERP backend (FastAPI + SQLite)

## Run it
```
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows   (Mac/Linux: source .venv/bin/activate)
pip install -r requirements.txt
uvicorn app.main:app --reload
```
- API docs (try every route in the browser): http://localhost:8000/docs
- The database file `erp.db` is created automatically next to `app/`.
- Then start the React app (`npm run dev`) and open Product Master.
  If your backend is not on port 8000, create `.env` in the React folder with `VITE_API_URL=http://localhost:PORT`.

## Routes (Product Master)
| Method | Path | What it does |
|---|---|---|
| POST | /api/products | Save a product. 409 if the name exists, 422 if a value is invalid |
| GET | /api/products?search=&limit=&offset= | List products, newest first |
| GET | /api/products/{id} | One product |
| PUT | /api/products/{id} | Update a product (Modify Product screen) |
| DELETE | /api/products | Clear all products |
| GET | /api/products/name-available?name= | For a live "name taken" check |
| GET | /api/products/options | Unit and package-unit lists |

## Test
`python -m pytest` (26 tests: saving, duplicate names, GST %, HSN, negative values, search).

## Files
- `app/database.py` tables + connection (the only place that knows it is SQLite)
- `app/schemas.py` the rules for a valid product
- `app/products.py` save/list/search queries
- `app/main.py` web routes

## Moving to PostgreSQL later
Only `database.py` and the SQL in `products.py` change (placeholders `?` become `%s`, money columns become `NUMERIC`).
