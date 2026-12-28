import logo from '../assets/logo.png'

// B-Accuracy company logo (from the original software).
export default function Logo({ height = 150 }) {
  return (
    <div className="logo" style={{ height }}>
      <img src={logo} alt="B-Accuracy - Business ERP Software Solution" style={{ height, width: 'auto' }} />
    </div>
  )
}
