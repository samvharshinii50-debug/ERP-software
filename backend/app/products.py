"""All database work for products. No web code here, so it is easy to test."""
import sqlite3
from decimal import ROUND_HALF_UP, Decimal
from typing import List, Optional

from .schemas import ProductIn, ProductOut


class DuplicateProduct(Exception):
    pass


def _dec(v: Optional[Decimal], places: int) -> Optional[str]:
    if v is None:
        return None
    return str(v.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP))


def _iso(v):
    return v.isoformat() if v is not None else None


def _row_to_product(row: sqlite3.Row) -> ProductOut:
    d = dict(row)
    d["gst_applicable"] = bool(d["gst_applicable"])
    return ProductOut.model_validate(d)


def name_exists(conn: sqlite3.Connection, name: str) -> bool:
    row = conn.execute("SELECT 1 FROM products WHERE lower(name) = lower(?)", (name.strip(),)).fetchone()
    return row is not None


def create_product(conn: sqlite3.Connection, p: ProductIn) -> ProductOut:
    if name_exists(conn, p.name):
        raise DuplicateProduct(p.name)
    try:
        cur = conn.execute(
            """INSERT INTO products
               (name, details, category, unit, per_unit_size, package_unit, hsn_code,
                gst_applicable, gst_percent, purchase_cost, profit_percent, sale_price, mrp,
                opening_qty, stock_date, reorder_level, expiry_date, batch_no, entry_date)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (p.name, p.details, p.category, p.unit, _dec(p.per_unit_size, 3), p.package_unit,
             p.hsn_code, int(p.gst_applicable), _dec(p.gst_percent, 2),
             _dec(p.purchase_cost, 2), _dec(p.profit_percent, 2), _dec(p.sale_price, 2), _dec(p.mrp, 2),
             _dec(p.opening_qty, 3), _iso(p.stock_date), _dec(p.reorder_level, 3),
             _iso(p.expiry_date), p.batch_no, p.entry_date.isoformat()),
        )
        conn.commit()
    except sqlite3.IntegrityError as e:  # two saves at the same moment: the unique index decides
        conn.rollback()
        raise DuplicateProduct(p.name) from e
    return get_product(conn, cur.lastrowid)


def get_product(conn: sqlite3.Connection, product_id: int) -> Optional[ProductOut]:
    row = conn.execute("SELECT * FROM products WHERE id = ?", (product_id,)).fetchone()
    return _row_to_product(row) if row else None


def list_products(conn: sqlite3.Connection, search: Optional[str] = None,
                  limit: int = 100, offset: int = 0) -> List[ProductOut]:
    sql, args = "SELECT * FROM products", []
    if search and search.strip():
        like = "%" + search.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%"
        sql += " WHERE name LIKE ? ESCAPE '\\' OR details LIKE ? ESCAPE '\\'"
        args += [like, like]
    sql += " ORDER BY id DESC LIMIT ? OFFSET ?"
    args += [limit, offset]
    return [_row_to_product(r) for r in conn.execute(sql, args).fetchall()]


def delete_all(conn: sqlite3.Connection) -> int:
    """Remove every product. Returns how many were removed."""
    cur = conn.execute("DELETE FROM products")
    conn.commit()
    return cur.rowcount


class NotFound(Exception):
    pass


def update_product(conn: sqlite3.Connection, product_id: int, p: ProductIn) -> ProductOut:
    """Replace all details of one product. The name must not belong to a different product."""
    if get_product(conn, product_id) is None:
        raise NotFound(product_id)
    other = conn.execute("SELECT 1 FROM products WHERE lower(name) = lower(?) AND id <> ?",
                         (p.name.strip(), product_id)).fetchone()
    if other:
        raise DuplicateProduct(p.name)
    try:
        conn.execute(
            """UPDATE products SET
               name=?, details=?, category=?, unit=?, per_unit_size=?, package_unit=?, hsn_code=?,
               gst_applicable=?, gst_percent=?, purchase_cost=?, profit_percent=?, sale_price=?, mrp=?,
               opening_qty=?, stock_date=?, reorder_level=?, expiry_date=?, batch_no=?, entry_date=?
               WHERE id=?""",
            (p.name, p.details, p.category, p.unit, _dec(p.per_unit_size, 3), p.package_unit,
             p.hsn_code, int(p.gst_applicable), _dec(p.gst_percent, 2),
             _dec(p.purchase_cost, 2), _dec(p.profit_percent, 2), _dec(p.sale_price, 2), _dec(p.mrp, 2),
             _dec(p.opening_qty, 3), _iso(p.stock_date), _dec(p.reorder_level, 3),
             _iso(p.expiry_date), p.batch_no, p.entry_date.isoformat(), product_id),
        )
        conn.commit()
    except sqlite3.IntegrityError as e:
        conn.rollback()
        raise DuplicateProduct(p.name) from e
    return get_product(conn, product_id)
