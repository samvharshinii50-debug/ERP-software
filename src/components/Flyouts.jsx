import { MENU } from '../menu.js'

// One panel per level of the open path, laid out left to right beside the sidebar.
export default function Flyouts({ path, onPick, onBack }) {
  const cols = []
  let list = MENU
  path.forEach((name, level) => {
    const node = list.find((x) => x.n === name)
    if (!node || !node.c) return
    cols.push({ title: name, items: node.c, level })
    list = node.c
  })
  if (!cols.length) return null
  return (
    <div className="flyouts" onClick={(e) => e.stopPropagation()}>
      {cols.map((col) => (
        <div className="col" key={col.level}>
          <h3>{col.title}</h3>
          {col.items.map((it) => (
            <button
              key={it.n}
              type="button"
              className={'it' + (path[col.level + 1] === it.n ? ' on' : '') + (it.hl ? ' hl' : '') + (it.off ? ' off' : '')}
              disabled={it.off}
              onClick={() => onPick(col.level + 1, it)}
            >
              <span>{it.n}</span>
              {it.c && !it.noArrow && <span aria-hidden="true">&#9656;</span>}
            </button>
          ))}
          <button type="button" className="back" onClick={() => onBack(col.level)}>&#8592; Back</button>
        </div>
      ))}
    </div>
  )
}
