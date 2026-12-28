import { useState } from 'react'
import Logo from './Logo.jsx'

// Demo check only. Replace with a call to your Python backend (e.g. POST /api/login).
const DEMO_PASSWORD = 'demo123'

export default function Login({ onSuccess, onExit }) {
  const [id, setId] = useState('')
  const [pwd, setPwd] = useState('')
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    if (!id.trim()) return setError('Enter your Login ID.')
    if (pwd !== DEMO_PASSWORD) {
      setPwd('')
      return setError('Password not valid. Enter the password again.')
    }
    onSuccess()
  }

  return (
    <section className="login">
      <form className="card" onSubmit={submit}>
        <div style={{ alignSelf: 'center' }}><Logo height={130} /></div>
        <h1>Sign in</h1>
        <label>Login ID<input value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" /></label>
        <label>Password<input type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} autoComplete="current-password" /></label>
        <div className="err" role="alert">{error}</div>
        <div className="row">
          <button className="btn" type="submit">Login</button>
          <button className="btn alt" type="button" onClick={onExit}>Exit</button>
        </div>
        <div className="hint">Demo only: Login ID <b>26AACW01</b>, password <b>demo123</b></div>
      </form>
    </section>
  )
}
