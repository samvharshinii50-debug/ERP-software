import { useEffect, useState } from 'react'
import { clearProducts, createProduct, listProducts, updateProduct } from '../api.js'
import StockView from './StockView.jsx'

const UNITS = ['NOS', 'GM', 'KG', 'LT', 'ML', 'MTR', 'CM', 'FT', 'MT']
const UQC = [
  ['BAG', 'Bag'],
  ['BKL', 'Buckles'],
  ['BOU', 'Bou'],
  ['BOX', 'Box'],
  ['BTL', 'Bottles'],
  ['BUN', 'Bunches'],
  ['CBM', 'Cubic meter'],
  ['CCM', 'Cubic centimeter'],
  ['CIN', 'Cubic inches'],
  ['CMS', 'Centimeter'],
  ['CTN', 'Carton'],
  ['DOZ', 'Dozen'],
  ['DRM', 'Drum'],
  ['FTS', 'Feet'],
  ['GGR', 'Great gross'],
  ['GMS', 'Gross'],
  ['GYD', 'Gross yards'],
  ['HKS', 'Hanks'],
  ['KGS', 'Kilograms'],
  ['KLR', 'Kiloliter'],
  ['KME', 'Kilometers'],
  ['LBS', 'Pounds'],
  ['LOT', 'Lots'],
  ['LTR', 'Liters'],
  ['MGS', 'Milli grams'],
  ['MTR', 'Meter'],
  ['MTS', 'Metric ton'],
  ['NOS', 'Numbers'],
  ['ODD', 'Odds'],
  ['PAC', 'Packs'],
  ['PCS', 'Pieces'],
  ['PRS', 'Pairs'],
  ['QTL', 'Quintal'],
  ['ROL', 'Rolls'],
  ['SDM', 'Decameter square'],
  ['SET', 'Sets'],
  ['SHT', 'Sheets'],
  ['SQF', 'Square feet'],
  ['SQI', 'Square inches'],
  ['SQM', 'Square meter'],
  ['SQY', 'Square yards'],
  ['TBS', 'Tablets'],
  ['THD', 'Thousands'],
  ['TOL', 'Tola'],
  ['TON', 'Great britain ton'],
  ['TUB', 'Tubes'],
  ['UGS', 'Us gallon'],
  ['UNT', 'Units'],
  ['VLS', 'Vials'],
  ['YDS', 'Yards'],
]  // [code, name] - the Package unit list from the original software

// Fields that are switched on. Remove a name from this list to grey that field out again.
const LIVE = new Set(['name', 'details', 'category', 'unit', 'size', 'uqc', 'hsn', 'gst', 'gstPct', 'cost', 'profit', 'sale', 'mrp', 'qty', 'stockDate', 'reorder', 'expiry', 'batch'])

const today = () => new Date().toISOString().slice(0, 10)
const blank = () => ({
  name: '', details: '', category: '',
  unit: 'NOS', size: '', uqc: 'PCS', hsn: '', gst: false, gstPct: '',
  cost: '', profit: '', sale: '', mrp: '',
  qty: '', stockDate: today(), reorder: '', expiry: '', batch: '',
})
// Product from the API -> form boxes
const n3 = (v) => (v == null || v === '' ? '' : String(Number(v)))
const toForm = (p) => ({
  name: p.name, details: p.details || '', category: p.category || '', unit: p.unit, size: n3(p.per_unit_size),
  uqc: p.package_unit, hsn: p.hsn_code || '', gst: !!p.gst_applicable, gstPct: n3(p.gst_percent),
  cost: n3(p.purchase_cost), profit: n3(p.profit_percent), sale: n3(p.sale_price), mrp: n3(p.mrp),
  qty: n3(p.opening_qty), stockDate: p.stock_date || '', reorder: n3(p.reorder_level), expiry: p.expiry_date || '', batch: p.batch_no || '',
})
const num = (v) => (v === '' || isNaN(Number(v)) ? 0 : Number(v))
const r2 = (n) => (Math.round(n * 100) / 100).toFixed(2)

// Package unit: pick from the list OR type any code yourself.
function UnitCombo({ value, onChange, disabled }) {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState(false) // the list is filtered only after you type
  const [active, setActive] = useState(-1)
  const q = typed ? value.trim().toLowerCase() : ''
  const items = UQC.filter(([c, n]) => !q || c.toLowerCase().startsWith(q) || n.toLowerCase().startsWith(q) || (q.length > 2 && n.toLowerCase().includes(q)))
  const pick = (c) => { onChange(c); setOpen(false); setTyped(false); setActive(-1) }
  function key(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((i) => Math.min(i + 1, items.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false) }
    else if (e.key === 'Enter' && open && active >= 0 && items[active]) pick(items[active][0]) // then Enter also moves on
  }
  useEffect(() => {
    if (open && active >= 0) document.querySelector('.combo-list .on')?.scrollIntoView({ block: 'nearest' })
  }, [active, open])
  return (
    <div className="combo">
      <input value={value} disabled={disabled} placeholder="Type or choose" maxLength={10} autoComplete="off"
        onChange={(e) => { onChange(e.target.value.toUpperCase()); setTyped(true); setOpen(true); setActive(-1) }}
        onFocus={(e) => { setTyped(false); setOpen(true); e.target.select() }}
        onBlur={() => setOpen(false)} onKeyDown={key} />
      <button type="button" tabIndex={-1} className="combo-btn" disabled={disabled} aria-label="Show package units"
        onMouseDown={(e) => { e.preventDefault(); setTyped(false); setOpen((o) => !o); e.currentTarget.previousSibling.focus() }}>▾</button>
      {open && !disabled && (
        <ul className="combo-list" role="listbox">
          {items.map(([c, n], i) => (
            <li key={c} role="option" aria-selected={c === value} className={i === active ? 'on' : ''}
              onMouseDown={(e) => { e.preventDefault(); pick(c) }}><b>{c}</b><span>{n}</span></li>
          ))}
          {items.length === 0 && <li className="none">No match: "{value}" will be saved as typed.</li>}
        </ul>
      )}
    </div>
  )
}

function Field({ label, error, hint, wide, children }) {
  return (
    <label className={'f' + (wide ? ' wide' : '')}>
      <span>{label}</span>
      {children}
      {error ? <small className="bad" role="alert">{error}</small> : hint ? <small>{hint}</small> : null}
    </label>
  )
}

// Products are saved to the Python backend (see src/api.js).
export default function ProductMaster({ onClose, start = 'form' }) {
  const [products, setProducts] = useState([])
  const [busy, setBusy] = useState(false)
  const [view, setView] = useState(start) // 'form' (new), 'modify', 'list' or 'stock'
  const [editId, setEditId] = useState(null) // Modify Product: the product being edited
  const [find, setFind] = useState('')       // Modify Product: letters typed in the product finder
  const [findOpen, setFindOpen] = useState(false)
  const modify = view === 'modify'
  const [q, setQ] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const refresh = () => listProducts().then(setProducts).catch((e) => setMsg(e.message))
  useEffect(() => { refresh() }, [])
  const [f, setF] = useState(blank())
  const [date, setDate] = useState(today())
  const [tried, setTried] = useState(false)
  const [msg, setMsg] = useState('')
  const [accept, setAccept] = useState(false) // Accept Data: must be ticked before Save
  const [next, setNext] = useState(true)      // Next Product: clear the form after saving
  const off = (k) => (modify && editId == null) || !LIVE.has(k) // Modify: everything stays grey until a product is chosen

  const set = (k) => (e) => { setMsg(''); setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }) }
  // Choosing PCS fills "Per unit size" with 1 (you can still change it afterwards).
  const setUnit = (e) => { setMsg(''); const unit = e.target.value; setF({ ...f, unit, size: unit === 'PCS' ? '1' : f.size }) }
  const setGst = (e) => { setMsg(''); setF({ ...f, gst: e.target.checked, gstPct: e.target.checked ? f.gstPct : '' }) }

  // Sale price follows cost and profit %; editing the sale price recalculates the profit %.
  const setCost = (e) => {
    const cost = e.target.value
    setMsg('')
    setF({ ...f, cost, sale: f.profit === '' ? f.sale : r2(num(cost) * (1 + num(f.profit) / 100)) })
  }
  const setProfit = (e) => {
    const profit = e.target.value
    setMsg('')
    setF({ ...f, profit, sale: profit === '' ? f.sale : r2(num(f.cost) * (1 + num(profit) / 100)) })
  }
  const setSale = (e) => {
    const sale = e.target.value
    setMsg('')
    setF({ ...f, sale, profit: num(f.cost) > 0 && sale !== '' ? r2(((num(sale) - num(f.cost)) / num(f.cost)) * 100) : f.profit })
  }

  const name = f.name.trim()
  const duplicate = name && products.some((p) => p.id !== editId && p.name.toLowerCase() === name.toLowerCase())
  const errors = {}
  if (!name) errors.name = 'Product name is required.'
  else if (duplicate) errors.name = 'A product with this name already exists.'
  if (!f.uqc.trim()) errors.uqc = 'Enter or choose a package unit.'
  if (f.hsn && !/^\d{4,8}$/.test(f.hsn)) errors.hsn = 'HSN code must be 4 to 8 digits.'
  if (f.gst && f.gstPct === '') errors.gstPct = 'Enter the GST percentage.'
  else if (f.gst && (num(f.gstPct) < 0 || num(f.gstPct) > 100)) errors.gstPct = 'GST must be between 0 and 100.'
  ;['size', 'cost', 'profit', 'sale', 'mrp', 'qty', 'reorder'].forEach((k) => {
    if (f[k] !== '' && num(f[k]) < 0) errors[k] = 'Cannot be negative.'
  })
  const hasErrors = Object.keys(errors).length > 0
  const show = (k) => (tried || (k === 'name' && duplicate) ? errors[k] : undefined)
  const belowCost = f.sale !== '' && f.cost !== '' && num(f.sale) < num(f.cost)
  const stockValue = r2(num(f.qty) * num(f.cost))

  async function save() {
    setTried(true)
    if (modify && editId == null) { setMsg('Choose a product first.'); return }
    if (!accept) { setMsg(modify ? 'Tick Accept Data to update.' : 'Tick Accept Data to save.'); return }
    if (hasErrors || busy) return
    setBusy(true)
    try {
      if (modify) {
        const saved = await updateProduct(editId, { ...f, name }, date)
        setProducts((list) => list.map((p) => (p.id === saved.id ? saved : p)))
        setAccept(false)
        if (next) { setEditId(null); setF(blank()); setFind(''); setTried(false); setMsg(`Updated: ${name}. Choose the next product.`); setTimeout(() => document.querySelector('.finder input')?.focus(), 0) }
        else setMsg(`Updated: ${name}`)
        return
      }
      const saved = await createProduct({ ...f, name }, date)
      setProducts((list) => [saved, ...list])
      setAccept(false)
      if (next) { setF(blank()); setTried(false); setMsg(`Saved: ${name}. Ready for the next product.`) }
      else setMsg(`Saved: ${name}`)
    } catch (e) {
      // 409 = the server says this name already exists (e.g. saved from another window)
      setMsg(e.message)
    } finally {
      setBusy(false)
    }
  }
  // Enter moves to the next enabled box instead of submitting. Press Enter on the Save button to save.
  function enterAsTab(e) {
    if (e.key !== 'Enter' || e.shiftKey) return
    const el = e.target
    if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement)) return
    e.preventDefault()
    const items = [...e.currentTarget.querySelectorAll('input, select, button[type=submit]')]
      .filter((x) => !x.disabled && x.type !== 'hidden' && x.offsetParent !== null)
    const next = items[items.indexOf(el) + 1]
    if (next) { next.focus(); if (next.select && next.type !== 'checkbox') next.select() }
  }
  // Enter moves to the next active box (like Tab). Nothing is saved by Enter; use the Save button.
  function enterToNext(e) {
    if (e.key !== 'Enter' || e.shiftKey) return
    const t = e.target
    if (t.tagName === 'BUTTON') return // Enter on a button still presses it
    e.preventDefault()
    const items = [...e.currentTarget.querySelectorAll('input, select, textarea, button.btn:not(.close)')]
      .filter((el) => !el.disabled && el.offsetParent !== null)
    const nextEl = items[items.indexOf(t) + 1]
    if (nextEl) { nextEl.focus(); if (nextEl.select && nextEl.type !== 'checkbox') nextEl.select() }
  }
  async function clearList() {
    try {
      await clearProducts()
      setProducts([]); setQ(''); setMsg('All products cleared.')
    } catch (e) { setMsg(e.message) }
    setConfirmClear(false)
  }
  function clearAll() {
    setF(blank()); setDate(today()); setTried(false); setAccept(false); setEditId(null); setFind('')
    setMsg('Form cleared.')
    e_focusFirst()
  }
  const e_focusFirst = () => setTimeout(() => document.querySelector(modify ? '.finder input' : '.pm input[data-first]')?.focus(), 0)
  function openView(v) { setMsg(''); setTried(false); setAccept(false); setEditId(null); setFind(''); setF(blank()); setDate(today()); setView(v); refresh(); if (v !== 'form') return; e_focusFirst() }
  function choose(p) {
    setEditId(p.id); setF(toForm(p)); setDate(p.entry_date || today()); setFind(p.name); setFindOpen(false)
    setTried(false); setAccept(false); setMsg(`Editing: ${p.name}`)
    setTimeout(() => document.querySelector('.pm input[data-first]')?.focus(), 0)
  }
  const matches = find.trim() ? products.filter((p) => p.name.toLowerCase().includes(find.trim().toLowerCase())).slice(0, 8) : []
  const soon = (what) => () => setMsg(`${what} is not built yet.`)

  if (view === 'stock' || view === 'closing') {
    const fromMenu = start === view // opened from the Reports menu, not from the entry page
    return <StockView key={view} kind={view === 'closing' ? 'closing' : 'opening'} products={products}
      backLabel={fromMenu ? 'Close' : '← Back to entry'} onBack={fromMenu ? onClose : () => openView('form')} />
  }

  if (view === 'list') {
    const rows = products.filter((p) => (p.name + ' ' + (p.details || '')).toLowerCase().includes(q.trim().toLowerCase()))
    const money = (v) => (v == null ? '' : v)
    return (
      <div className="pm">
        <div className="pm-head"><div>
          <h2>List of Products</h2>
          <p className="pm-note">{rows.length} of {products.length} product{products.length === 1 ? '' : 's'}</p>
        </div></div>
        {msg && <p className="pm-status">{msg}</p>}
        <div className="pl-tools">
          <input className="pl-search" placeholder="Search product name or details" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="pl-actions">
            <button type="button" className="btn clear" disabled={!products.length} onClick={() => setConfirmClear(true)}>Clear</button>
            <button type="button" className="btn" onClick={() => openView('form')}>← Back to entry</button>
          </div>
        </div>
        {confirmClear && (
          <div className="pl-confirm" role="alertdialog">
            <span>Delete all {products.length} saved product{products.length === 1 ? '' : 's'}? This cannot be undone.</span>
            <button type="button" className="btn danger" onClick={clearList}>Yes, delete all</button>
            <button type="button" className="btn clear" onClick={() => setConfirmClear(false)}>Cancel</button>
          </div>
        )}
        <div className="pl-wrap">
          <table className="pl">
            <thead><tr>
              <th>#</th><th>Date</th><th>Product name</th><th>Product details</th><th>Country / Category</th><th>Unit</th>
              <th className="r">Per unit size</th><th>Package unit</th><th>HSN</th><th>GST</th>
              <th className="r">Purchase cost</th><th className="r">Profit %</th><th className="r">Sale price</th><th className="r">M.R.P</th>
              <th className="r">Opening qty</th><th>Stock date</th><th className="r">Re-order</th><th>Exp. date</th><th>Batch / Serial</th>
            </tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan="19" className="empty">{products.length ? 'No product matches your search.' : 'No products saved yet.'}</td></tr>}
              {rows.map((p, i) => (
                <tr key={p.id}>
                  <td>{i + 1}</td><td>{p.entry_date}</td><td><b>{p.name}</b></td><td>{p.details}</td><td>{p.category}</td><td>{p.unit}</td>
                  <td className="r">{money(p.per_unit_size)}</td><td>{p.package_unit}</td><td>{p.hsn_code}</td>
                  <td>{p.gst_applicable ? `${Number(p.gst_percent)}%` : 'No'}</td>
                  <td className="r">{money(p.purchase_cost)}</td><td className="r">{money(p.profit_percent)}</td><td className="r">{money(p.sale_price)}</td><td className="r">{money(p.mrp)}</td>
                  <td className="r">{money(p.opening_qty)}</td><td>{p.stock_date}</td><td className="r">{money(p.reorder_level)}</td><td>{p.expiry_date}</td><td>{p.batch_no}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  return (
    <form className="pm" noValidate onKeyDown={enterAsTab} onSubmit={(e) => { e.preventDefault(); save() }}>
      <div className="pm-head">
        <div>
          <h2>{modify ? 'Modify Product' : 'Master Chart of Product Management'}</h2>
          <div className="pm-links">
            {['Opening Stock View', 'Modify Product', 'List Products', 'Reference Master', 'Modify Reference Master'].map((t) => (
              <button type="button" key={t} className={'chip' + ((t === 'Modify Product' && modify) ? ' on' : '')}
                onClick={t === 'List Products' ? () => openView('list') : t === 'Modify Product' ? () => openView('modify') : t === 'Opening Stock View' ? () => openView('stock') : soon(t)}>{t}</button>
            ))}
          </div>
        </div>
        <label className="f date"><span>Date</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      </div>

      {modify && (
        <section className="pm-card finder">
          <label className="f wide"><span>Product name <em>(enter first 4 letters)</em></span>
            <input value={find} autoComplete="off" placeholder="Start typing a product name"
              onChange={(e) => { setFind(e.target.value); setFindOpen(true); if (editId != null) { setEditId(null); setF(blank()); setAccept(false) } }}
              onFocus={() => setFindOpen(true)} onBlur={() => setTimeout(() => setFindOpen(false), 120)}
              onKeyDown={(e) => { if (e.key === 'Enter' && matches.length) { e.preventDefault(); e.stopPropagation(); choose(matches[0]) } }} />
          </label>
          {findOpen && find.trim() && editId == null && (
            <ul className="combo-list finder-list" role="listbox">
              {matches.map((p) => <li key={p.id} role="option" onMouseDown={(e) => { e.preventDefault(); choose(p) }}><b>{p.name}</b><span>{p.package_unit}{p.details ? ' · ' + p.details : ''}</span></li>)}
              {matches.length === 0 && <li className="none">No product starts with or contains "{find}".</li>}
            </ul>
          )}
          {editId == null && <small>Pick a product to edit its details. The boxes below stay grey until you do.</small>}
        </section>
      )}

      <div className="pm-cols">
        <div className="pm-col">
          <section className="pm-card">
            <h3>Basic details</h3>
            <Field label="Product name *" wide error={show('name')}>
              <input data-first autoFocus={!modify} disabled={off('name')} value={f.name} onChange={set('name')} aria-invalid={!!show('name')} />
            </Field>
            <Field label="Product details"><input disabled={off('details')} value={f.details} onChange={set('details')} /></Field>
            <Field label="Country / Category"><input disabled={off('category')} value={f.category} onChange={set('category')} /></Field>
          </section>
          <section className="pm-card">
            <h3>Pricing</h3>
            <Field label="Purchase cost (₹)" error={show('cost')}><input type="number" min="0" step="0.01" disabled={off('cost')} value={f.cost} onChange={setCost} placeholder="0.00" /></Field>
            <Field label="Gross profit (%)" error={show('profit')}><input type="number" step="0.01" disabled={off('profit')} value={f.profit} onChange={setProfit} placeholder="0.00" /></Field>
            <Field label="Sale price (₹)" error={show('sale')} hint={belowCost ? undefined : 'Calculated from cost and profit %'}>
              <input type="number" min="0" step="0.01" disabled={off('sale')} value={f.sale} onChange={setSale} placeholder="0.00" />
              {belowCost && <small className="warn">Sale price is below the purchase cost.</small>}
            </Field>
            <Field label="M.R.P (₹)" error={show('mrp')}><input type="number" min="0" step="0.01" disabled={off('mrp')} value={f.mrp} onChange={set('mrp')} placeholder="0.00" /></Field>
          </section>
        </div>

        <div className="pm-col">
          <section className="pm-card">
            <h3>Units and tax</h3>
            <Field label="Select unit"><select disabled={off('unit')} value={f.unit} onChange={setUnit}>{UNITS.map((u) => <option key={u}>{u}</option>)}</select></Field>
            <Field label="Per unit size" error={show('size')}><input type="number" min="0" step="any" disabled={off('size')} value={f.size} onChange={set('size')} placeholder="0" /></Field>
            <Field label="Package unit (UQC)" error={show('uqc')}><UnitCombo disabled={off('uqc')} value={f.uqc} onChange={(v) => { setMsg(''); setF((p) => ({ ...p, uqc: v })) }} /></Field>
            <Field label="HSN code" error={show('hsn')}><input inputMode="numeric" disabled={off('hsn')} value={f.hsn} onChange={set('hsn')} placeholder="e.g. 8471" /></Field>
            <label className="check"><input type="checkbox" disabled={off('gst')} checked={f.gst} onChange={setGst} /> GST applicable</label>
            <Field label="GST (%)" error={show('gstPct')} hint={off('gst') ? undefined : f.gst ? undefined : 'Tick GST applicable first'}>
              <input type="number" min="0" max="100" step="0.01" disabled={off('gstPct') || !f.gst} value={f.gstPct} onChange={set('gstPct')} placeholder="0.00" />
            </Field>
          </section>
          <section className="pm-card">
            <h3>Stock</h3>
            <Field label="Opening stock qty" error={show('qty')}><input type="number" min="0" step="any" disabled={off('qty')} value={f.qty} onChange={set('qty')} placeholder="0" /></Field>
            <Field label="Opening stock value (₹)" hint="Quantity × purchase cost"><input value={stockValue} readOnly disabled tabIndex={-1} className="ro" /></Field>
            <Field label="Stock as on date"><input type="date" disabled={off('stockDate')} value={f.stockDate} onChange={set('stockDate')} /></Field>
            <Field label="Re-order level" error={show('reorder')}><input type="number" min="0" step="any" disabled={off('reorder')} value={f.reorder} onChange={set('reorder')} placeholder="0" /></Field>
            <Field label="Exp. date"><input type="date" disabled={off('expiry')} value={f.expiry} onChange={set('expiry')} /></Field>
            <Field label="Ref / Batch / Serial no."><input disabled={off('batch')} value={f.batch} onChange={set('batch')} /></Field>
          </section>
        </div>
      </div>

      <div className="pm-bar">
        <label className="check"><input type="checkbox" checked={accept} onChange={(e) => { setMsg(''); setAccept(e.target.checked) }} /> Accept data</label>
        <label className="check"><input type="checkbox" checked={next} onChange={(e) => setNext(e.target.checked)} /> Next product</label>
        <div className="pm-status" role="status">
          {msg || (modify && editId == null ? 'Choose a product to modify.' : !accept ? `Tick Accept data to enable ${modify ? 'Update' : 'Save'}.` : products.length ? `${products.length} product${products.length > 1 ? 's' : ''} saved` : '')}
        </div>
        <button type="button" className="btn clear" onClick={clearAll}>Clear</button>
        <button type="submit" className="btn" disabled={!accept || busy}>{busy ? 'Saving…' : modify ? 'Update' : 'Save'}</button>
        <button type="button" className="btn close" onClick={onClose}>Close</button>
      </div>
    </form>
  )
}
