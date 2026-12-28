import { useState } from 'react'
import Login from './components/Login.jsx'
import Dashboard from './components/Dashboard.jsx'

// Flow from the flowchart: Login -> Dashboard, or Exit.
export default function App() {
  const [stage, setStage] = useState('login') // 'login' | 'app' | 'bye'

  if (stage === 'app') return <Dashboard onExit={() => setStage('bye')} />
  if (stage === 'bye') {
    return (
      <section className="bye">
        <h1>You have exited ERP</h1>
        <button className="btn" onClick={() => setStage('login')}>Start again</button>
      </section>
    )
  }
  return <Login onSuccess={() => setStage('app')} onExit={() => setStage('bye')} />
}
