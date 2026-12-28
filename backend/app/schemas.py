"""Request and response shapes. These repeat the checks the Product Master screen makes."""
from datetime import date, datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, Field, field_validator, model_validator

UNITS = ["NOS", "GM", "KG", "LT", "ML", "MTR", "CM", "FT", "MT"]
# Package unit (UQC) is free text: choose a standard code or type your own. The screen offers this list.

Money = Optional[Decimal]


def _clean(v):
    """Trim text; an empty string becomes None."""
    if isinstance(v, str):
        v = v.strip()
        return v or None
    return v


class ProductIn(BaseModel):
    name: str = Field(max_length=150)
    details: Optional[str] = Field(default=None, max_length=500)
    category: Optional[str] = Field(default=None, max_length=100)

    unit: str = "NOS"
    per_unit_size: Optional[Decimal] = Field(default=None, ge=0, max_digits=14, decimal_places=3)
    package_unit: str = Field(default="PCS", max_length=40)
    hsn_code: Optional[str] = None
    gst_applicable: bool = False
    gst_percent: Optional[Decimal] = Field(default=None, ge=0, le=100, max_digits=5, decimal_places=2)

    purchase_cost: Optional[Decimal] = Field(default=None, ge=0, max_digits=14, decimal_places=2)
    profit_percent: Optional[Decimal] = Field(default=None, ge=-100, max_digits=9, decimal_places=2)
    sale_price: Optional[Decimal] = Field(default=None, ge=0, max_digits=14, decimal_places=2)
    mrp: Optional[Decimal] = Field(default=None, ge=0, max_digits=14, decimal_places=2)

    opening_qty: Optional[Decimal] = Field(default=None, ge=0, max_digits=14, decimal_places=3)
    stock_date: Optional[date] = None
    reorder_level: Optional[Decimal] = Field(default=None, ge=0, max_digits=14, decimal_places=3)
    expiry_date: Optional[date] = None
    batch_no: Optional[str] = Field(default=None, max_length=100)

    entry_date: date = Field(default_factory=date.today)

    @field_validator("name", "details", "category", "hsn_code", "batch_no",
                     "per_unit_size", "gst_percent", "purchase_cost", "profit_percent",
                     "sale_price", "mrp", "opening_qty", "reorder_level",
                     "stock_date", "expiry_date", mode="before")
    @classmethod
    def trim(cls, v):
        return _clean(v)

    @field_validator("name")
    @classmethod
    def name_required(cls, v):
        if not v:
            raise ValueError("Product name is required.")
        return v

    @field_validator("unit")
    @classmethod
    def unit_known(cls, v):
        if v not in UNITS:
            raise ValueError(f"Unit must be one of: {', '.join(UNITS)}.")
        return v

    @field_validator("package_unit")
    @classmethod
    def uqc_text(cls, v):
        v = (v or "").strip().upper()
        if not v:
            raise ValueError("Enter or choose a package unit.")
        if len(v) > 10:
            raise ValueError("Package unit can be at most 10 characters.")
        return v

    @field_validator("hsn_code")
    @classmethod
    def hsn_digits(cls, v):
        if v is not None and not (v.isascii() and v.isdigit() and 4 <= len(v) <= 8):
            raise ValueError("HSN code must be 4 to 8 digits.")
        return v

    @model_validator(mode="after")
    def gst_rules(self):
        if self.gst_applicable and self.gst_percent is None:
            raise ValueError("Enter the GST percentage when GST is applicable.")
        if not self.gst_applicable and self.gst_percent is not None:
            raise ValueError("GST percentage is only allowed when GST is applicable.")
        return self


class ProductOut(ProductIn):
    """What the API returns. Decimals are sent as exact strings, e.g. "10.50"."""
    id: int
    created_at: datetime

    @field_validator("unit")
    @classmethod
    def unit_known(cls, v):
        return v  # products saved earlier with an old unit (e.g. PCS) must still load


class NameCheck(BaseModel):
    name: str
    available: bool
