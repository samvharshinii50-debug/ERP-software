"""Web routes. Kept thin: the real work is in products.py."""
import sqlite3
from contextlib import asynccontextmanager
from typing import Iterator, List

from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from . import products
from .database import connect, init_db
from .schemas import UNITS, NameCheck, ProductIn, ProductOut


@asynccontextmanager
async def lifespan(app: FastAPI):
    conn = connect()
    init_db(conn)
    conn.close()
    yield


app = FastAPI(title="ERP API", version="0.1.0", lifespan=lifespan)

# Lets the React dev server (npm run dev) call this API from the browser.
app.add_middleware(
    CORSMiddleware,
    # any port on localhost / 127.0.0.1 (Vite moves to 5174, 5175... if 5173 is busy)
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db() -> Iterator[sqlite3.Connection]:
    conn = connect()
    try:
        yield conn
    finally:
        conn.close()


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/products/options")
def product_options():
    """Dropdown values for the Product Master screen."""
    return {"units": UNITS}


@app.get("/api/products/name-available", response_model=NameCheck)
def name_available(name: str = Query(min_length=1), db: sqlite3.Connection = Depends(get_db)):
    """For the live 'name already exists' warning while typing."""
    return NameCheck(name=name.strip(), available=not products.name_exists(db, name))


@app.post("/api/products", response_model=ProductOut, status_code=201)
def create_product(body: ProductIn, db: sqlite3.Connection = Depends(get_db)):
    try:
        return products.create_product(db, body)
    except products.DuplicateProduct:
        raise HTTPException(status_code=409, detail="A product with this name already exists.")


@app.get("/api/products", response_model=List[ProductOut])
def list_products(
    search: str = "",
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: sqlite3.Connection = Depends(get_db),
):
    return products.list_products(db, search, limit, offset)


@app.put("/api/products/{product_id}", response_model=ProductOut)
def update_product(product_id: int, body: ProductIn, db: sqlite3.Connection = Depends(get_db)):
    """Used by the Modify Product screen."""
    try:
        return products.update_product(db, product_id, body)
    except products.NotFound:
        raise HTTPException(status_code=404, detail="Product not found.")
    except products.DuplicateProduct:
        raise HTTPException(status_code=409, detail="A product with this name already exists.")


@app.delete("/api/products")
def clear_products(db: sqlite3.Connection = Depends(get_db)):
    """Clear the whole product list (used by the Clear button in List Products)."""
    return {"deleted": products.delete_all(db)}


@app.get("/api/products/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: sqlite3.Connection = Depends(get_db)):
    found = products.get_product(db, product_id)
    if not found:
        raise HTTPException(status_code=404, detail="Product not found.")
    return found
