import { useEffect, useState } from 'react'
import Header from './Header.jsx'
import Sidebar from './Sidebar.jsx'
import Flyouts from './Flyouts.jsx'
import LedgerForm from './LedgerForm.jsx'
import ProductMaster from './ProductMaster.jsx'
import flag from '../assets/flag.png'
import Logo from './Logo.jsx'

export default function Dashboard({ onExit }) {
  const [path, setPath] = useState([])      // open menu path, e.g. ['Data Input', 'Accounts ...']
  const [screen, setScreen] = useState(null) // breadcrumb names of the opened screen

  // Click outside or Esc closes the menus.
  useEffect(() => {
    const close = () => setPath([])
    const esc = (e) => e.key === 'Escape' && close()
    document.addEventListener('click', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', esc) }
  }, [])

  function pick(level, item) {
    const next = [...path.slice(0, level), item.n]
    if (item.c) return setPath(next)
    setScreen(next)
    setPath([])
  }

  const title = screen && screen[screen.length - 1]
  // screens that are real forms or reports (the rest are placeholders)
  const PM = { 'New Product Ledger': 'form', 'Modify Product Ledger': 'modify', 'Opening Stock & Value': 'stock', 'Closing Stock & Value': 'closing' }
  const pmStart = PM[title]
  const wideScreen = !!pmStart
  return (
    <div className="app">
      <Header onExit={onExit} />
      <div className="main">
        <Sidebar onPick={pick} />
        <Flyouts path={path} onPick={pick} onBack={(level) => setPath(path.slice(0, level))} />
        <div className="content">
          <div className="home">
              <img src={flag} alt="Flag of India" style={{ height: 118 }} />
              <Logo height={150} />
          </div>
          {screen && (
            <div className={'screen' + (wideScreen ? ' wide' : '')}>
              <div className="crumb">{screen.slice(0, -1).join(' › ')} › <b>{title}</b></div>
              {!pmStart && <h2>{title}</h2>}
              {title === 'New Master Ledger' && <LedgerForm />}
              {pmStart && <ProductMaster key={title} start={pmStart} onClose={() => setScreen(null)} />}
              {title !== 'New Master Ledger' && !pmStart && <p>Prototype screen for <b>{title}</b>. In the real system this loads from the Python backend.</p>}
            </div>
          )}
        </div>
      </div>
      <footer className="foot">
        <span>GST Type :- Gst Registered Dealer</span>
        <b>ERP System</b>
        <span>ERP Model: Premier Plus | Login ID: 26AACW01</span>
      </footer>
    </div>
  )
}
