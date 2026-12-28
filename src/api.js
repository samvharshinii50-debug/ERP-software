// All calls to the Python backend live here.
// In dev, set VITE_API_URL in a .env file if your backend is not on port 8000.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status }
}

async function call(path, options) {
  let res
  try {
    res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...options })
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0)
  }
  if (res.ok) return res.json()
  let detail = 'Something went wrong.'
  try {
    const body = await res.json()
    if (typeof body.detail === 'string') detail = body.detail
    else if (Array.isArray(body.detail) && body.detail[0]) detail = String(body.detail[0].msg).replace(/^Value error, /, '')
  } catch { /* keep the default message */ }
  throw new ApiError(detail, res.status)
}

const blankToNull = (v) => (v === '' || v === undefined ? null : v)

// Screen fields -> API fields
export function toApiProduct(f, date) {
  return {
    name: f.name, details: blankToNull(f.details), category: blankToNull(f.category),
    unit: f.unit, per_unit_size: blankToNull(f.size), package_unit: f.uqc,
    hsn_code: blankToNull(f.hsn), gst_applicable: f.gst, gst_percent: f.gst ? blankToNull(f.gstPct) : null,
    purchase_cost: blankToNull(f.cost), profit_percent: blankToNull(f.profit),
    sale_price: blankToNull(f.sale), mrp: blankToNull(f.mrp),
    opening_qty: blankToNull(f.qty), stock_date: blankToNull(f.stockDate),
    reorder_level: blankToNull(f.reorder), expiry_date: blankToNull(f.expiry),
    batch_no: blankToNull(f.batch), entry_date: date,
  }
}

// Demo mode (VITE_API_URL=demo): no server; products live in memory until the page is closed.
// Used only for the shareable preview. Same rules as the real backend.
const demo = BASE === 'demo'
const mem = []
const demoCreate = (f, date) => {
  const p = toApiProduct(f, date)
  if (mem.some((m) => m.name.toLowerCase() === p.name.trim().toLowerCase())) throw new ApiError('A product with this name already exists.', 409)
  const two = (v, n = 2) => (v == null ? null : Number(v).toFixed(n))
  const row = { ...p, name: p.name.trim(), id: mem.length + 1, per_unit_size: two(p.per_unit_size, 3), gst_percent: two(p.gst_percent),
    purchase_cost: two(p.purchase_cost), profit_percent: two(p.profit_percent), sale_price: two(p.sale_price), mrp: two(p.mrp) }
  mem.unshift(row)
  return Promise.resolve(row)
}

const demoUpdate = (id, f, date) => {
  const i = mem.findIndex((m) => m.id === id)
  if (i < 0) throw new ApiError('Product not found.', 404)
  const p = toApiProduct(f, date)
  if (mem.some((m) => m.id !== id && m.name.toLowerCase() === p.name.trim().toLowerCase())) throw new ApiError('A product with this name already exists.', 409)
  const two = (v, n = 2) => (v == null ? null : Number(v).toFixed(n))
  mem[i] = { ...p, name: p.name.trim(), id, per_unit_size: two(p.per_unit_size, 3), gst_percent: two(p.gst_percent),
    purchase_cost: two(p.purchase_cost), profit_percent: two(p.profit_percent), sale_price: two(p.sale_price), mrp: two(p.mrp) }
  return Promise.resolve(mem[i])
}

export const updateProduct = (id, f, date) => (demo ? demoUpdate(id, f, date) : call(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(toApiProduct(f, date)) }))
export const clearProducts = () => (demo ? Promise.resolve(mem.splice(0)) : call('/api/products', { method: 'DELETE' }))
export const listProducts = () => (demo ? Promise.resolve([...mem]) : call('/api/products?limit=500'))
export const createProduct = (f, date) => (demo ? demoCreate(f, date) : call('/api/products', { method: 'POST', body: JSON.stringify(toApiProduct(f, date)) }))
