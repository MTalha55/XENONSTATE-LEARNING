import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { LogIn, UserPlus, AlertCircle, ShieldCheck } from 'lucide-react'

function getAuthErrorMessage(code) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-posta veya şifre hatalı.'
    case 'auth/email-already-in-use':
      return 'Bu e-posta adresi zaten kayıtlı.'
    case 'auth/weak-password':
      return 'Şifre en az 6 karakter olmalıdır.'
    case 'auth/invalid-email':
      return 'Geçerli bir e-posta adresi girin.'
    case 'auth/too-many-requests':
      return 'Çok fazla deneme yaptınız. Lütfen biraz bekleyin.'
    case 'auth/email-not-verified':
      return 'Lütfen önce e-posta adresinize gönderilen onay bağlantısına tıklayın.'
    default:
      return 'Bir hata oluştu. Lütfen tekrar deneyin.'
  }
}

export default function LoginPage() {
  const navigate = useNavigate()
  const { loginWithEmail, registerWithEmail, resetPassword, loginAsGuest } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setSubmitting(true)
    try {
      if (mode === 'login') {
        await loginWithEmail(email.trim(), password)
      } else {
        const normalizedName = name
          .toLowerCase()
          .replace(/0/g, 'o')
          .replace(/1/g, 'i')
          .replace(/3/g, 'e')
          .replace(/4/g, 'a')
          .replace(/5/g, 's')
          .replace(/7/g, 't')
          .replace(/[^a-z0-9]/g, '')
        if (normalizedName.includes('xenonstate')) {
          setError('Bu kullanıcı adı kullanılamaz.')
          setSubmitting(false)
          return
        }
        await registerWithEmail(name, email.trim(), password)
        setInfo('Kayıt başarılı! E-posta adresinize gönderilen onay bağlantısına tıkladıktan sonra giriş yapabilirsiniz.')
        setMode('login')
        setPassword('')
      }
    } catch (err) {
      setError(getAuthErrorMessage(err.code))
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetPassword = async () => {
    setError('')
    setInfo('')
    if (!email.trim()) {
      setError('Şifre sıfırlamak için önce e-posta adresinizi girin.')
      return
    }
    try {
      await resetPassword(email.trim())
      setInfo('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.')
    } catch (err) {
      setError(getAuthErrorMessage(err.code))
    }
  }

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 0%, rgba(2,132,199,0.12) 0%, var(--bg-primary) 70%)',
        padding: 16
      }}
    >
      <div style={{ width: '100%', maxWidth: 420, textAlign: 'center' }}>
        {/* Logo */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <img
              src="./img/logo.png"
              alt="XENONSTATE LEARN"
              style={{ height: 140, width: 'auto', objectFit: 'contain' }}
            />
          </div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: -0.5 }}>
            XENONSTATE <span style={{ color: 'var(--cyan)' }}>LEARNİNG</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6, fontSize: '0.95rem' }}>
            Çok dilli kelime öğrenme platformu
          </p>
        </div>

        {/* Auth Card */}
        <div className="card" style={{ padding: '28px 24px', textAlign: 'left' }}>
          {/* Mode Tabs */}
          <div className="tab-nav" style={{ marginBottom: 20 }}>
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setError('') }}
            >
              <LogIn size={15} /> Giriş Yap
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setError('') }}
            >
              <UserPlus size={15} /> Kayıt Ol
            </button>
          </div>

          {error && (
            <div style={{
              background: 'var(--red-bg)', border: '1px solid var(--red)',
              borderRadius: 8, padding: '10px 12px', marginBottom: 16,
              color: 'var(--red)', fontSize: '0.85rem',
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} /> {error}
            </div>
          )}

          {info && (
            <div style={{
              background: 'var(--green-bg)', border: '1px solid var(--green)',
              borderRadius: 8, padding: '10px 12px', marginBottom: 16,
              color: 'var(--green)', fontSize: '0.85rem'
            }}>
              ✓ {info}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Kullanıcı Adı
                  </label>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {name.length}/16
                  </span>
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Kullanıcı adınız (3-16 karakter)"
                  minLength={3}
                  maxLength={16}
                  required
                />
              </div>
            )}

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                E-posta
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ornek@mail.com"
                required
                style={{
                  background: 'var(--bg-secondary)', border: '1.5px solid var(--border)',
                  borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                  fontSize: '1rem', padding: '10px 14px', width: '100%', outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                Şifre
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                minLength={6}
                required
                style={{
                  background: 'var(--bg-secondary)', border: '1.5px solid var(--border)',
                  borderRadius: 'var(--radius-md)', color: 'var(--text-primary)',
                  fontSize: '1rem', padding: '10px 14px', width: '100%', outline: 'none'
                }}
              />
              {mode === 'login' && (
                <div style={{ textAlign: 'right', marginTop: 6 }}>
                  <button
                    type="button"
                    onClick={handleResetPassword}
                    style={{
                      background: 'none', border: 'none', color: 'var(--cyan)',
                      fontSize: '0.8rem', cursor: 'pointer', padding: 0
                    }}
                  >
                    Şifremi Unuttum
                  </button>
                </div>
              )}
            </div>

            {mode === 'register' && (
              <div style={{
                background: 'rgba(56, 189, 248, 0.06)',
                border: '1px solid rgba(56, 189, 248, 0.2)',
                borderRadius: 10,
                padding: '10px 12px',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.5,
                display: 'flex',
                gap: 8,
                alignItems: 'flex-start'
              }}>
                <ShieldCheck size={16} color="var(--cyan)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong style={{ color: 'var(--text-primary)' }}>Gizlilik Politikası:</strong> E-posta adresiniz ve şifreniz güvenli altyapı ile korunmaktadır. Lütfen şifrenizi kimseyle paylaşmayınız. E-posta adresiniz yalnızca öğrenme ilerlemenizi ve hata kayıtlarınızı saklayabilmemiz için gereklidir; üçüncü taraflarla paylaşılmaz.
                </div>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 4 }}
              disabled={submitting}
            >
              {submitting
                ? 'Lütfen bekleyin...'
                : mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '18px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>veya</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-lg"
            style={{ width: '100%' }}
            onClick={() => { loginAsGuest(); navigate('/') }}
          >
            Misafir Olarak Devam Et
          </button>

          <p style={{ marginTop: 14, fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.5 }}>
            Misafir modunda ilerlemeniz kaydedilmez.
          </p>
        </div>
      </div>
    </div>
  )
}
