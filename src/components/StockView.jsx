import { useEffect, useMemo, useRef, useState } from 'react'
import { ORG, buildStockReport, downloadBlob, fmtMoney, fmtQty, pdfBlob, reportHtml, wordBlob } from '../reports.js'

const today = () => new Date().toISOString().slice(0, 10)

// "Opening Stock View": product wise stock and value, with Print / PDF / Word.
export default function StockView({ products, onBack, backLabel = '← Back to entry', kind = 'opening' }) {
  const closing = kind === 'closing'
  const fileName = closing ? 'Closing-Stock-Value' : 'Stock-Value'
  const [asOn, setAsOn] = useState(today())
  const [category, setCategory] = useState('')
  const [note, setNote] = useState('')
  const [preview, setPreview] = useState(false) // print preview window
  const frame = useRef(null)
  useEffect(() => {
    if (!preview) return
    const esc = (e) => e.key === 'Escape' && setPreview(false)
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [preview])
  const categories = useMemo(() => [...new Set(products.map((p) => p.category).filter(Boolean))].sort(), [products])
  const r = useMemo(() => buildStockReport(products, { asOn, category, kind }), [products, asOn, category, kind])
  const stamp = asOn.replace(/-/g, '')
  // Same page that gets printed; on screen it gets a margin so it looks like paper.
  const pageHtml = useMemo(() => reportHtml(r).replace('</style>', '@media screen{html{background:#fff}body{padding:14mm}}</style>'), [r])

  const run = (fn, ok) => () => {
    try { fn(); setNote(ok) } catch (e) { setNote('Could not do that here: ' + e.message) }
  }

  return (
    <div className="pm sv">
      <div className="pm-head"><div>
        <h2>{closing ? 'Closing Stock & Value' : 'Opening Stock View'}</h2>
        <p className="pm-note">{closing
          ? 'Closing stock = opening stock for now. Purchase and sales entries will change it once those screens are built.'
          : 'Products with an opening stock quantity, as on the chosen date.'}</p>
      </div></div>

      <div className="sv-tools">
        <label className="f"><span>As on date</span><input type="date" value={asOn} onChange={(e) => { setAsOn(e.target.value); setNote('') }} /></label>
        <label className="f"><span>Category</span>
          <select value={category} onChange={(e) => { setCategory(e.target.value); setNote('') }}>
            <option value="">All Product</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <div className="sv-actions">
          <button type="button" className="btn" onClick={() => setPreview(true)}>Print preview</button>
          <button type="button" className="btn" onClick={run(() => downloadBlob(pdfBlob(r), `${fileName}-${stamp}.pdf`), 'PDF downloaded.')}>Download PDF</button>
          <button type="button" className="btn" onClick={run(() => downloadBlob(wordBlob(r), `${fileName}-${stamp}.doc`), 'Word file downloaded.')}>Download Word</button>
          <button type="button" className="btn clear" onClick={onBack}>{backLabel}</button>
        </div>
      </div>
      {note && <p className="pm-status" role="status">{note}</p>}

      {preview && (
        <div className="modal-back" onClick={() => setPreview(false)}>
          <div className="modal pv" role="dialog" aria-modal="true" aria-label="Print preview" onClick={(e) => e.stopPropagation()}>
            <div className="pv-bar">
              <h3>Print preview</h3>
              <div className="pv-btns">
                <button type="button" className="btn" onClick={run(() => frame.current.contentWindow.print(), 'Print window opened.')}>Print</button>
                <button type="button" className="btn" onClick={run(() => downloadBlob(pdfBlob(r), `${fileName}-${stamp}.pdf`), 'PDF downloaded.')}>Download PDF</button>
                <button type="button" className="btn" onClick={run(() => downloadBlob(wordBlob(r), `${fileName}-${stamp}.doc`), 'Word file downloaded.')}>Download Word</button>
                <button type="button" className="btn clear" onClick={() => setPreview(false)}>Close</button>
              </div>
            </div>
            <div className="pv-stage"><iframe ref={frame} title="Print preview" srcDoc={pageHtml} className="pv-page" /></div>
          </div>
        </div>
      )}

      <div className="sheet" id="stock-sheet">
        <div className="sheet-top">
          <div><h3>{ORG}</h3><i>{r.subtitle}</i></div>
          <div className="sheet-right"><b>{r.title}</b><br />Category : {r.category}</div>
        </div>
        <table className="sheet-t">
          <thead>
            <tr><th rowSpan="2">S.No.</th><th rowSpan="2">Product Name</th><th rowSpan="2">Package<br />Contains</th><th rowSpan="2">Tax %</th>
              <th colSpan="2">S T O C K</th><th rowSpan="2">Cost<br />Per unit</th><th rowSpan="2">Tot-Value<br />(₹)</th></tr>
            <tr><th>in Quantity</th><th>in Loose Qty</th></tr>
          </thead>
          <tbody>
            {r.rows.length === 0 && <tr><td colSpan="8" className="empty">No stock to show for this date and category.</td></tr>}
            {r.rows.map((x) => (
              <tr key={x.code}>
                <td className="c">{x.sno})</td><td>{x.name}<div className="code">Code : {x.code}</div></td>
                <td className="r">{x.package}</td><td className="r">{x.tax}</td><td className="r">{x.qty}</td><td />
                <td className="r">{x.cost}</td><td className="r">{fmtMoney(x.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="sheet-total"><span>Total Stock as on date :</span><b>{fmtQty(r.totalQty)}</b><b>₹ {fmtMoney(r.totalValue)}</b></div>
      </div>
    </div>
  )
}
