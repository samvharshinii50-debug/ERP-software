import { useEffect, useState } from 'react'
import { BellIcon, MailIcon, PowerIcon } from '../icons.jsx'
import whatsapp from '../assets/whatsapp.png'

function useNow() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

export default function Header({ onExit }) {
  const now = useNow()
  const [ask, setAsk] = useState(false) // logout confirmation pop-up
  useEffect(() => {
    if (!ask) return
    const esc = (e) => e.key === 'Escape' && setAsk(false)
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [ask])
  const date = `${now.toLocaleDateString('en-GB', { weekday: 'long' })} - ${now.getDate()} - ${now.toLocaleDateString('en-GB', { month: 'short' })} - ${now.getFullYear()}`
  return (
    <header className="top">
      <div className="qr">QR code</div>
      <div className="college">
        <b>ANNA ADARSH COLLEGE FOR WOMEN </b>
        <span>&#9679; Main System . Sam Vharshinii G | Reg No : 2513541108051</span>
      </div>
      <div className="clock"><b>{now.toLocaleTimeString('en-GB')}</b><span>{date}</span></div>
      <div className="tools">
        <button className="tool" aria-label="Notifications"><BellIcon /></button>
        <button className="tool wa" aria-label="WhatsApp"><img src={whatsapp} alt="" /></button>
        <button className="tool" aria-label="Email"><MailIcon /></button>
        <button className="tool" style={{ background: '#B91C1C' }} aria-label="Exit" onClick={(e) => { e.stopPropagation(); setAsk(true) }}><PowerIcon /></button>
      </div>
      {ask && (
        <div className="modal-back" onClick={() => setAsk(false)}>
          <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="lo-title" onClick={(e) => e.stopPropagation()}>
            <h3 id="lo-title">Log out?</h3>
            <p>Are you sure you want to log out of the ERP system?</p>
            <div className="modal-btns">
              <button type="button" className="btn clear" autoFocus onClick={() => setAsk(false)}>Stay</button>
              <button type="button" className="btn danger" onClick={onExit}>Yes, log out</button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
