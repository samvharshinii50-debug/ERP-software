"""SQLite connection and table definitions.

Money and quantities are stored as TEXT holding an exact decimal ("10.50"),
because SQLite has no true decimal type and floats would round money wrongly.
When you move to PostgreSQL, change those columns to NUMERIC(14,2) / NUMERIC(14,3).
"""
import os
import sqlite3
from pathlib import Path
from typing import Optional

DB_PATH = os.environ.get("ERP_DB", str(Path(__file__).resolve().parent.parent / "erp.db"))

SCHEMA = """
CREATE TABLE IF NOT EXISTS products (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT    NOT NULL,
    details         TEXT,
    category        TEXT,
    unit            TEXT    NOT NULL,
    per_unit_size   TEXT,
    package_unit    TEXT    NOT NULL,
    hsn_code        TEXT,
    gst_applicable  INTEGER NOT NULL DEFAULT 0 CHECK (gst_applicable IN (0, 1)),
    gst_percent     TEXT,
    purchase_cost   TEXT,
    profit_percent  TEXT,
    sale_price      TEXT,
    mrp             TEXT,
    opening_qty     TEXT,
    stock_date      TEXT,
    reorder_level   TEXT,
    expiry_date     TEXT,
    batch_no        TEXT,
    entry_date      TEXT    NOT NULL,
    created_at      TEXT    NOT NULL DEFAULT (datetime('now')),
    CHECK (gst_applicable = 1 OR gst_percent IS NULL)
);

-- One product name only, ignoring upper/lower case ("Pen" and "pen" are the same).
CREATE UNIQUE INDEX IF NOT EXISTS ux_products_name ON products (lower(name));
"""


def connect(path: Optional[str] = None) -> sqlite3.Connection:
    # check_same_thread=False: FastAPI may use a different worker thread for the same request.
    conn = sqlite3.connect(path or DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db(conn: sqlite3.Connection) -> None:
    conn.executescript(SCHEMA)
    conn.commit()
