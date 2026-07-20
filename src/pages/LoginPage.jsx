import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import './LoginPage.css'

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@qadash.local', password: 'Admin123!' },
  { label: 'QA Lead', email: 'qalead@qadash.local', password: 'QaLead123!' },
  { label: 'Reviewer (Aisyah Putri)', email: 'aisyah.putri@qadash.local', password: 'Reviewer123!' },
]

export default function LoginPage() {
  const { login, error, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    login(email, password)
  }

  function fillDemo(account) {
    setEmail(account.email)
    setPassword(account.password)
  }

  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="login-brand">QA Analytics</div>
        <h1>Penetapan Status Mutu Produk</h1>
        <p className="login-sub">Masuk untuk mengakses dashboard, mengajukan batch baru, dan memutuskan status.</p>

        <label className="login-field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@qadash.local"
            required
          />
        </label>
        <label className="login-field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </label>

        {error ? <div className="login-error">{error}</div> : null}

        <button type="submit" className="login-submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>

        <div className="login-demo">
          <span>Demo accounts:</span>
          <div className="login-demo-list">
            {DEMO_ACCOUNTS.map((acc) => (
              <button type="button" key={acc.email} onClick={() => fillDemo(acc)}>
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  )
}
