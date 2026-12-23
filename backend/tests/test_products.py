import sqlite3
from decimal import Decimal

import pytest
from pydantic import ValidationError

from app.database import connect, init_db
from app.products import DuplicateProduct, NotFound, create_product, delete_all, update_product, get_product, list_products, name_exists
from app.schemas import ProductIn


@pytest.fixture
def db():
    conn = connect(":memory:")
    init_db(conn)
    yield conn
    conn.close()


def make(**kw):
    return ProductIn(**{"name": "Pen", **kw})


def test_minimal_product_gets_defaults(db):
    p = create_product(db, make())
    assert p.id == 1 and p.name == "Pen"
    assert p.unit == "NOS" and p.package_unit == "PCS" and p.gst_applicable is False
    assert p.purchase_cost is None and p.created_at is not None


def test_full_product_round_trips_exactly(db):
    p = create_product(db, make(
        details="Blue ink", unit="KG", per_unit_size="12", package_unit="PAC", hsn_code="9608",
        gst_applicable=True, gst_percent="18", purchase_cost="10.10", mrp="15.55",
        sale_price="12.50", profit_percent="23.76"))
    again = get_product(db, p.id)
    assert again.purchase_cost == Decimal("10.10") and again.mrp == Decimal("15.55")
    assert again.gst_percent == Decimal("18.00") and again.per_unit_size == Decimal("12.000")
    assert again.gst_applicable is True and again.hsn_code == "9608"


def test_name_is_trimmed_and_required():
    assert make(name="  Pen  ").name == "Pen"
    for bad in ("", "   "):
        with pytest.raises(ValidationError):
            ProductIn(name=bad)


def test_duplicate_name_ignores_case_and_spaces(db):
    create_product(db, make(name="Pen"))
    for again in ("pen", "PEN", "  Pen "):
        with pytest.raises(DuplicateProduct):
            create_product(db, make(name=again))
    assert name_exists(db, "pEn") and not name_exists(db, "Pencil")
    assert len(list_products(db)) == 1


def test_database_itself_blocks_duplicates(db):
    create_product(db, make(name="Pen"))
    with pytest.raises(sqlite3.IntegrityError):
        db.execute("INSERT INTO products (name, unit, package_unit, entry_date) VALUES ('PEN','NOS','PCS','2026-12-14')")


def test_gst_percent_rules():
    with pytest.raises(ValidationError):
        make(gst_applicable=True)                       # percentage missing
    with pytest.raises(ValidationError):
        make(gst_applicable=False, gst_percent="5")     # percentage without GST
    with pytest.raises(ValidationError):
        make(gst_applicable=True, gst_percent="101")
    with pytest.raises(ValidationError):
        make(gst_applicable=True, gst_percent="-1")
    assert make(gst_applicable=True, gst_percent="0").gst_percent == 0


@pytest.mark.parametrize("field,value", [
    ("hsn_code", "12"), ("hsn_code", "123456789"), ("hsn_code", "ab12"),
    ("unit", "XYZ"), ("package_unit", "   "), ("package_unit", "ABCDEFGHIJK"),
    ("purchase_cost", "-1"), ("mrp", "-0.01"), ("per_unit_size", "-5"),
    ("purchase_cost", "1.234"),                          # more than 2 decimal places
])
def test_invalid_values_are_rejected(field, value):
    with pytest.raises(ValidationError):
        make(**{field: value})


def test_blank_optional_fields_become_empty(db):
    p = create_product(db, make(details="  ", hsn_code="", purchase_cost="", expiry_date=""))
    assert p.details is None and p.hsn_code is None and p.purchase_cost is None and p.expiry_date is None


def test_list_is_newest_first_and_searchable(db):
    for n in ("Pen", "Pencil", "Notebook 100%"):
        create_product(db, make(name=n))
    assert [p.name for p in list_products(db)] == ["Notebook 100%", "Pencil", "Pen"]
    assert [p.name for p in list_products(db, "pen")] == ["Pencil", "Pen"]
    assert [p.name for p in list_products(db, "100%")] == ["Notebook 100%"]   # % is not a wildcard
    assert list_products(db, "100_") == []                                     # nor is _
    assert len(list_products(db, limit=1)) == 1 and len(list_products(db, limit=5, offset=2)) == 1


def test_get_missing_product(db):
    assert get_product(db, 999) is None


def test_clear_all_products(db):
    for n in ("Pen", "Pencil"):
        create_product(db, make(name=n))
    assert delete_all(db) == 2
    assert list_products(db) == [] and not name_exists(db, "Pen")
    create_product(db, make(name="Pen"))   # the name can be used again
    assert delete_all(db) == 1 and delete_all(db) == 0


def test_bag_is_a_valid_package_unit(db):
    assert create_product(db, make(package_unit="BAG")).package_unit == "BAG"


def test_package_unit_can_be_typed_manually(db):
    assert create_product(db, make(name="A", package_unit="yds")).package_unit == "YDS"   # upper-cased
    assert create_product(db, make(name="B", package_unit=" Hnk ")).package_unit == "HNK"   # own code, trimmed


def test_new_unit_list_and_old_rows_still_load(db):
    assert create_product(db, make(name="A", unit="FT")).unit == "FT"
    with pytest.raises(ValidationError):
        make(name="B", unit="PCS")                       # no longer offered
    db.execute("INSERT INTO products (name, unit, package_unit, entry_date) VALUES ('Old','PKT','PCS','2026-12-01')")
    db.commit()
    assert {p.unit for p in list_products(db)} == {"FT", "PKT"}   # the old row does not break the list


def test_update_product(db):
    a = create_product(db, make(name="Pen", purchase_cost="10"))
    create_product(db, make(name="Pencil"))
    new = update_product(db, a.id, make(name="Pen Blue", purchase_cost="12.50", gst_applicable=True, gst_percent="12",
                                        opening_qty="3", package_unit="bag", entry_date="2026-12-01"))
    assert new.id == a.id and new.name == "Pen Blue" and new.purchase_cost == Decimal("12.50")
    assert new.gst_percent == Decimal("12.00") and new.opening_qty == Decimal("3.000") and new.package_unit == "BAG"
    assert str(new.entry_date) == "2026-12-01" and len(list_products(db)) == 2


def test_update_keeps_own_name_but_not_anothers(db):
    a = create_product(db, make(name="Pen"))
    b = create_product(db, make(name="Pencil"))
    assert update_product(db, a.id, make(name="PEN", details="same name, new case")).details == "same name, new case"
    with pytest.raises(DuplicateProduct):
        update_product(db, b.id, make(name="pen"))
    assert get_product(db, b.id).name == "Pencil"          # unchanged after the refused update


def test_update_missing_product(db):
    with pytest.raises(NotFound):
        update_product(db, 99, make())
