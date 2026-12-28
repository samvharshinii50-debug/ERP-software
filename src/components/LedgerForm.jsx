import { useState } from 'react'

const GROUPS = ['Sundry Debtors', 'Sundry Creditors', 'Bank Accounts', 'Cash-in-Hand', 'Sales Accounts', 'Purchase Accounts']

export default function LedgerForm() {
  const [form, setForm] = useState({ name: '', group: GROUPS[0], opening: '0.00', side: 'Dr' })
  const [msg, setMsg] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  function save(e) {
    e.preventDefault()
    // Replace with: fetch('/api/ledgers', { method: 'POST', body: JSON.stringify(form) })
    setMsg(`Saved (demo): ${form.name} added to ${form.group}`)
  }

  return (
    <form onSubmit={save} onReset={() => { setMsg(''); setForm({ ...form, name: '', opening: '0.00' }) }}>
      <div className="grid">
        <label>Ledger name<input required value={form.name} onChange={set('name')} /></label>
        <label>Ledger group<select value={form.group} onChange={set('group')}>{GROUPS.map((g) => <option key={g}>{g}</option>)}</select></label>
        <label>Opening balance<input type="number" step="0.01" value={form.opening} onChange={set('opening')} /></label>
        <label>Dr / Cr<select value={form.side} onChange={set('side')}><option>Dr</option><option>Cr</option></select></label>
      </div>
      <div className="row" style={{ marginTop: 16, maxWidth: 320 }}>
        <button className="btn" type="submit">Save</button>
        <button className="btn alt" type="reset">Clear</button>
      </div>
      <div className="ok" role="status">{msg}</div>
    </form>
  )
}
