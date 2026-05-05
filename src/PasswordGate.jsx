import { useState, useEffect } from 'react'

const CORRECT = 'aaviza2026'
const SESSION_KEY = 'aq_auth'

export default function PasswordGate({ children }) {
  const [unlocked, setUnlocked] = useState(false)
  const [input, setInput]       = useState('')
  const [error, setError]       = useState(false)
  const [shake, setShake]       = useState(false)

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === '1') setUnlocked(true)
  }, [])

  function attempt(e) {
    e.preventDefault()
    if (input === CORRECT) {
      sessionStorage.setItem(SESSION_KEY, '1')
      setUnlocked(true)
    } else {
      setError(true)
      setShake(true)
      setTimeout(() => setShake(false), 500)
    }
  }

  if (unlocked) return children

  return (
    <div style={{
      minHeight: '100vh',
      background: '#07101E',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Inter, Arial, sans-serif',
    }}>
      <div style={{
        background: '#0d1f35',
        border: '1px solid #0ABFCC33',
        borderRadius: 16,
        padding: '48px 40px',
        width: 360,
        textAlign: 'center',
        animation: shake ? 'shake 0.4s ease' : 'none',
      }}>
        {/* Logo mark */}
        <div style={{
          width: 56, height: 56,
          background: 'linear-gradient(135deg,#0ABFCC,#3DDDC4)',
          borderRadius: 14,
          margin: '0 auto 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 26, fontWeight: 900, color: '#07101E',
        }}>U</div>

        <div style={{ color: '#0ABFCC', fontWeight: 700, fontSize: 13, letterSpacing: 2, marginBottom: 6 }}>
          UPCORE TECHNOLOGIES
        </div>
        <div style={{ color: '#fff', fontWeight: 700, fontSize: 20, marginBottom: 6 }}>
          Quote Agent Demo
        </div>
        <div style={{ color: '#8899aa', fontSize: 13, marginBottom: 32 }}>
          Enter your access code to continue
        </div>

        <form onSubmit={attempt}>
          <input
            autoFocus
            type="password"
            placeholder="Access code"
            value={input}
            onChange={e => { setInput(e.target.value); setError(false) }}
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: 8,
              border: error ? '1.5px solid #ff4d4f' : '1.5px solid #0ABFCC44',
              background: '#07101E',
              color: '#fff',
              fontSize: 15,
              outline: 'none',
              boxSizing: 'border-box',
              marginBottom: error ? 8 : 16,
              transition: 'border 0.2s',
            }}
          />
          {error && (
            <div style={{ color: '#ff4d4f', fontSize: 13, marginBottom: 12 }}>
              Incorrect access code. Please try again.
            </div>
          )}
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 8,
              border: 'none',
              background: 'linear-gradient(135deg,#0ABFCC,#0891B2)',
              color: '#fff',
              fontWeight: 700,
              fontSize: 15,
              cursor: 'pointer',
              letterSpacing: 0.5,
            }}
          >
            Enter
          </button>
        </form>
      </div>

      <style>{`
        @keyframes shake {
          0%,100% { transform: translateX(0) }
          20%      { transform: translateX(-8px) }
          40%      { transform: translateX(8px) }
          60%      { transform: translateX(-6px) }
          80%      { transform: translateX(6px) }
        }
      `}</style>
    </div>
  )
}
