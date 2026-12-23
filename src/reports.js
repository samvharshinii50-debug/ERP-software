// Report data + Print / PDF / Word (.doc) output for "Opening Stock View".
// No libraries: the PDF is written by hand (plain Helvetica text and lines).
export const ORG = 'ANNA ADARSH COLLEGE FOR WOMEN - Sam Vharshinii G, Reg No 2513541108051'
const num = (v) => (v == null || v === '' || isNaN(Number(v)) ? 0 : Number(v))

export const fmtMoney = (n) => num(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const fmtQty = (n) => Number(num(n).toFixed(3)).toString() // 1 -> "1", 2.5 -> "2.5"
export const fmtDate = (iso) => (iso && /^\d{4}-\d\d-\d\d$/.test(iso) ? iso.split('-').reverse().join('/') : '')

// Rows of the "Product wise stock and value" report.
// A product is listed when it has an opening quantity and its stock date is on or before "as on".
export function buildStockReport(products, { asOn, category = '', kind = 'opening' }) {
  const closing = kind === 'closing'
  const rows = products
    .filter((p) => num(p.opening_qty) > 0)
    .filter((p) => !p.stock_date || !asOn || p.stock_date <= asOn)
    .filter((p) => !category || (p.category || '') === category)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((p, i) => {
      const qty = num(p.opening_qty), cost = num(p.purchase_cost)
      return {
        sno: i + 1, name: p.name, code: p.id,
        package: p.per_unit_size ? `${num(p.per_unit_size).toFixed(2)} ${p.unit}` : '',
        tax: num(p.gst_applicable ? p.gst_percent : 0).toFixed(2),
        qty: `${fmtQty(qty)} ${p.package_unit}`.trim(), qtyNum: qty,
        loose: '', cost: fmtMoney(cost), value: qty * cost,
      }
    })
  return {
    rows,
    totalQty: rows.reduce((t, r) => t + r.qtyNum, 0),
    totalValue: rows.reduce((t, r) => t + r.value, 0),
    title: closing ? 'PRODUCT WISE CLOSING STOCK and VALUE' : 'PRODUCT WISE STOCK and VALUE',
    subtitle: `Product Wise ${closing ? 'Closing ' : ''}Stock Value as on ${fmtDate(asOn)}`,
    kind,
    category: category || 'All Product',
  }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// A stand-alone HTML page of the report. Used for printing and for the Word file.
export function reportHtml(r, { forWord = false } = {}) {
  const body = r.rows.length
    ? r.rows.map((x) => `<tr><td class="c">${x.sno})</td><td>${esc(x.name)}<div class="code">Code : ${esc(x.code)}</div></td><td class="r">${esc(x.package)}</td><td class="r">${x.tax}</td><td class="r">${esc(x.qty)}</td><td></td><td class="r">${x.cost}</td><td class="r">${fmtMoney(x.value)}</td></tr>`).join('')
    : '<tr><td colspan="8" class="c">No stock to show for this date and category.</td></tr>'
  return `<!DOCTYPE html><html${forWord ? ' xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"' : ''}><head><meta charset="utf-8"><title>${esc(r.title)}</title>
<style>
@page{size:A4;margin:14mm}
body{font-family:Arial,Helvetica,sans-serif;color:#000;font-size:11px}
h1{font-size:15px;margin:0 0 4px}.top{width:100%;border-collapse:collapse;margin-bottom:10px}.top td{border:0;padding:0;vertical-align:top}
.sub{font-style:italic;font-size:13px}.rt{text-align:right}.rt b{font-size:12px}
table.t{width:100%;border-collapse:collapse}.t th,.t td{border:1px solid #000;padding:4px 6px}.t th{background:#eee;text-align:center}
.r{text-align:right}.c{text-align:center}.code{font-size:9px;color:#444;margin-top:6px}
.tot{width:100%;margin-top:6px;border-collapse:collapse}.tot td{padding:3px 6px;font-weight:bold}
tr{page-break-inside:avoid}
</style></head><body>
<table class="top"><tr><td><h1>${esc(ORG)}</h1><div class="sub">${esc(r.subtitle)}</div></td>
<td class="rt"><b>${esc(r.title)}</b><br>Category : ${esc(r.category)}</td></tr></table>
<table class="t"><thead><tr><th rowspan="2">S.No.</th><th rowspan="2">Product Name</th><th rowspan="2">Package<br>Contains</th><th rowspan="2">Tax %</th><th colspan="2">S T O C K</th><th rowspan="2">Cost<br>Per unit</th><th rowspan="2">Tot-Value<br>(Rs.)</th></tr>
<tr><th>in Quantity</th><th>in Loose Qty</th></tr></thead><tbody>${body}</tbody></table>
<table class="tot"><tr><td class="r" style="width:55%">Total Stock as on date :</td><td class="r">${fmtQty(r.totalQty)}</td><td class="r" style="width:22%">Rs. ${fmtMoney(r.totalValue)}</td></tr></table>
</body></html>`
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export const wordBlob = (r) => new Blob(['\ufeff', reportHtml(r, { forWord: true })], { type: 'application/msword' })

// Print through a hidden frame so only the report (not the whole app) is printed.
export function printReport(r) {
  const frame = document.createElement('iframe')
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'
  document.body.appendChild(frame)
  const doc = frame.contentWindow.document
  doc.open(); doc.write(reportHtml(r)); doc.close()
  setTimeout(() => {
    try { frame.contentWindow.focus(); frame.contentWindow.print() } finally { setTimeout(() => frame.remove(), 1500) }
  }, 250)
}

// ---------- PDF (hand written) ----------
const WIDTH_DIGIT = 0.556
function textWidth(s, size, bold) {
  let w = 0
  for (const ch of s) {
    if (/[0-9]/.test(ch)) w += WIDTH_DIGIT
    else if (/[.,:;'|!iljtf ]/.test(ch)) w += 0.278
    else if (/[A-Z]/.test(ch)) w += 0.68
    else if (/[mwMW@]/.test(ch)) w += 0.85
    else w += 0.52
  }
  return w * size * (bold ? 1.05 : 1)
}
const pdfText = (s) => String(s).replace(/₹/g, 'Rs.').replace(/[^\x20-\x7e\xa0-\xff]/g, '?').replace(/([\\()])/g, '\\$1')

function wrap(s, maxW, size) {
  const words = String(s).split(/\s+/); const lines = []; let cur = ''
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w
    if (textWidth(t, size) <= maxW || !cur) cur = t
    else { lines.push(cur); cur = w }
  }
  if (cur) lines.push(cur)
  return lines.length ? lines : ['']
}

export function pdfBlob(r) {
  const W = 595.28, H = 841.89, M = 30, size = 9
  const cols = [ // [header, width, align]
    ['S.No.', 34, 'c'], ['Product Name', 150, 'l'], ['Package Contains', 74, 'r'], ['Tax %', 38, 'r'],
    ['Stock in Qty', 70, 'r'], ['Loose Qty', 48, 'r'], ['Cost / unit', 56, 'r'], ['Tot-Value (Rs.)', 63, 'r'],
  ]
  const tableW = cols.reduce((t, c) => t + c[1], 0)
  const pages = []
  let ops, y
  const newPage = (first) => {
    ops = []; pages.push(ops); y = H - M
    if (first) {
      txt(ORG, M, y - 10, 13, 'F2'); y -= 28
      txt(r.subtitle, M, y, 10.5, 'F3')
      txt(r.title, W - M - textWidth(r.title, 10, true), y + 14, 10, 'F2')
      const cat = `Category : ${r.category}`
      txt(cat, W - M - textWidth(cat, 9), y, 9, 'F1'); y -= 22
    }
    header()
  }
  const txt = (s, x, yy, sz, font = 'F1') => ops.push(`BT /${font} ${sz} Tf ${x.toFixed(2)} ${yy.toFixed(2)} Td (${pdfText(s)}) Tj ET`)
  const line = (x1, y1, x2, y2) => ops.push(`${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`)
  function header() {
    const h = 24
    ops.push('0.93 g'); ops.push(`${M} ${(y - h).toFixed(2)} ${tableW} ${h} re f`); ops.push('0 g')
    let x = M
    cols.forEach(([t, w]) => {
      const ls = wrap(t, w - 6, 8)
      ls.slice(0, 2).forEach((l, i) => txt(l, x + (w - textWidth(l, 8, true)) / 2, y - 10 - i * 9.5, 8, 'F2'))
      x += w
    })
    box(M, y - h, tableW, h); vlines(y, y - h); y -= h
  }
  const box = (x, yy, w, h) => ops.push(`${x} ${yy.toFixed(2)} ${w} ${h} re S`)
  const vlines = (top, bottom) => { let x = M; cols.forEach(([, w]) => { line(x, top, x, bottom); x += w }); line(M + tableW, top, M + tableW, bottom) }

  ops = null; newPage(true)
  const rows = r.rows.length ? r.rows : [{ empty: true }]
  rows.forEach((row) => {
    if (row.empty) {
      const t = 'No stock to show for this date and category.'
      txt(t, M + (tableW - textWidth(t, size)) / 2, y - 16, size); box(M, y - 24, tableW, 24); y -= 24; return
    }
    const nameLines = wrap(row.name, cols[1][1] - 8, size)
    const h = Math.max(26, nameLines.length * 11 + 15)
    if (y - h < M + 40) newPage(false)
    const cells = [`${row.sno})`, null, row.package, row.tax, row.qty, row.loose, row.cost, fmtMoney(row.value)]
    let x = M
    cols.forEach(([, w, al], i) => {
      if (i === 1) {
        nameLines.forEach((l, k) => txt(l, x + 4, y - 11 - k * 11, size))
        txt(`Code : ${row.code}`, x + 4, y - h + 5, 7, 'F1')
      } else if (cells[i]) {
        const tw = textWidth(cells[i], size)
        txt(cells[i], al === 'r' ? x + w - 4 - tw : x + (w - tw) / 2, y - 11, size)
      }
      x += w
    })
    box(M, y - h, tableW, h); vlines(y, y - h); y -= h
  })
  if (y - 40 < M) newPage(false)
  y -= 6
  line(M + 250, y, M + tableW, y)
  const tq = fmtQty(r.totalQty), tv = `Rs. ${fmtMoney(r.totalValue)}`
  txt('Total Stock as on date :', M + 250 - textWidth('Total Stock as on date :', 9, true) - 6, y - 13, 9, 'F2')
  txt(tq, M + 250 + 70 - textWidth(tq, 9, true), y - 13, 9, 'F2')
  txt(tv, M + tableW - 4 - textWidth(tv, 9, true), y - 13, 9, 'F2')
  line(M + 250, y - 20, M + tableW, y - 20)
  pages.forEach((p, i) => { ops = p; const t = `Page ${i + 1} of ${pages.length}`; txt(t, W - M - textWidth(t, 8), 18, 8) })

  // Assemble the file: 1 catalog, 2 pages, 3-5 fonts, then (page, content) pairs.
  const objs = []
  const add = (s) => { objs.push(s); return objs.length }
  add('<< /Type /Catalog /Pages 2 0 R >>')
  add(`<< /Type /Pages /Kids [${pages.map((_, i) => `${6 + i * 2} 0 R`).join(' ')}] /Count ${pages.length} >>`)
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>')
  pages.forEach((p, i) => {
    add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${7 + i * 2} 0 R >>`)
    const content = '0.6 w\n' + p.join('\n')
    add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
  })
  let out = '%PDF-1.4\n'; const offs = []
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n` })
  const xref = out.length
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  const bytes = new Uint8Array(out.length)
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255
  return new Blob([bytes], { type: 'application/pdf' })
}
