import { MENU } from '../menu.js'
import { MenuIcon } from '../icons.jsx'

// Only Data Input is highlighted.
export default function Sidebar({ onPick }) {
  return (
    <nav aria-label="Main menu">
      {MENU.map((m) => (
        <button
          key={m.n}
          type="button"
          className={'m' + (m.n === 'Data Input' ? ' on' : '')}
          onClick={(e) => { e.stopPropagation(); onPick(0, m) }}
        >
          <MenuIcon name={m.n} />
          <span>{m.n}</span>
          <span aria-hidden="true" className="arrow">&#9656;</span>
        </button>
      ))}
    </nav>
  )
}
