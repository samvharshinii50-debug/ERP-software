// Static, trusted SVG shapes for the seven sidebar icons.
const SHAPES = {
  'Data Input': '<rect width="48" height="48" rx="11" fill="#14284B"/><path d="M24 11V28M17 21L24 28L31 21M13 36H35" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
  'Global Trade': '<rect width="48" height="48" rx="11" fill="#0F766E"/><g fill="none" stroke="#fff" stroke-width="2.8"><circle cx="24" cy="24" r="13"/><ellipse cx="24" cy="24" rx="6" ry="13"/><path d="M11 24H37"/></g>',
  Reports: '<rect width="48" height="48" rx="11" fill="#14284B"/><path d="M15 35V26M24 35V13M33 35V20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  Modify: '<rect width="48" height="48" rx="11" fill="#0F766E"/><path d="M13 35L15 27L30 12L36 18L21 33ZM26 16L32 22" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>',
  Progress: '<rect width="48" height="48" rx="11" fill="#14284B"/><path d="M12 33L21 24L27 29L36 17M28 16H37V25" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
  Settings: '<rect width="48" height="48" rx="11" fill="#0F766E"/><path d="M12 16H36M12 24H36M12 32H36" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g fill="#fff"><circle cx="30" cy="16" r="4.5"/><circle cx="18" cy="24" r="4.5"/><circle cx="27" cy="32" r="4.5"/></g>',
  Dashboard: '<rect width="48" height="48" rx="11" fill="#14284B"/><g fill="#fff"><rect x="11" y="11" width="11" height="16" rx="3"/><rect x="26" y="11" width="11" height="9" rx="3"/><rect x="11" y="31" width="11" height="6" rx="3"/><rect x="26" y="24" width="11" height="13" rx="3"/></g>',
}

export function MenuIcon({ name }) {
  return <svg viewBox="0 0 48 48" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SHAPES[name] }} />
}

const stroke = { fill: 'none', stroke: '#fff', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
export const BellIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M6 17V11a6 6 0 0 1 12 0v6l2 1H4ZM10 21h4" /></svg>
export const MailIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M4 7l8 6 8-6" /></svg>
export const PowerIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke}><path d="M12 3v9M7 6a8 8 0 1 0 10 0" /></svg>
