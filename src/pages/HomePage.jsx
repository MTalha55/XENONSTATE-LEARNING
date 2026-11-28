import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { fetchLanguages } from '../services/firestore'
import { ChevronRight, AlertCircle, Sparkles, Lock } from 'lucide-react'

const DEFAULT_LANGS = [
  { id: 'ingilizce', label: 'İngilizce', flag: '🇬🇧', nativeName: 'English', subtitle: '4.953 kelime • A1-C1', locked: false },
  { id: 'rusca',     label: 'Rusça',     flag: '🇷🇺', nativeName: 'Русский', subtitle: 'Yakında eklenecek', locked: true },
  { id: 'almanca',   label: 'Almanca',   flag: '🇩🇪', nativeName: 'Deutsch', subtitle: 'Yakında eklenecek', locked: true }
]

export default function HomePage() {
  const { user, profile, isGuest } = useAuth()
  const [langs, setLangs] = useState(DEFAULT_LANGS)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    fetchLanguages()
      .then(data => { if (data?.length) setLangs(data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const username = profile?.displayName || user?.displayName || user?.email?.split('@')[0] || 'Kullanıcı'

  return (
    <div className="page-container">
      {/* Hero Header */}
      <div style={{ marginBottom: 36, textAlign: 'center' }}>
        <div
          className="badge badge-cyan"
          style={{ marginBottom: 14, padding: '5px 14px', fontSize: '0.78rem' }}
        >
          <Sparkles size={13} /> Kişisel Dil Öğrenme Alanın
        </div>
        <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.5px', marginBottom: 10 }}>
          {isGuest ? 'Öğrenmek istediğin dili seç' : `Hoş geldin, ${username}!`}
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: 520, margin: '0 auto', fontSize: '0.96rem' }}>
          {isGuest
            ? 'Misafir olarak hemen çalışmaya başlayabilirsin. İlerlemeni kaydetmek için giriş yap.'
            : 'Bugün hangi dilde pratik yapmak istersin? Seviyeni seç ve hemen başla.'}
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
          <div className="spinner" />
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
          gap: 18
        }}>
          {langs.map(lang => {
            const isLocked = lang.locked || lang.id === 'rusca' || lang.id === 'almanca'
            const cardContent = (
              <div
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  cursor: isLocked ? 'not-allowed' : 'pointer',
                  opacity: isLocked ? 0.55 : 1,
                  padding: '22px 20px',
                  borderColor: isLocked ? 'var(--border)' : 'rgba(56, 189, 248, 0.22)'
                }}
                onMouseEnter={e => {
                  if (isLocked) return
                  e.currentTarget.style.borderColor = 'var(--cyan)'
                  e.currentTarget.style.background = 'var(--bg-card-hover)'
                  e.currentTarget.style.transform = 'translateY(-3px)'
                  e.currentTarget.style.boxShadow = '0 12px 32px rgba(56, 189, 248, 0.16)'
                }}
                onMouseLeave={e => {
                  if (isLocked) return
                  e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.22)'
                  e.currentTarget.style.background = 'var(--bg-card)'
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 4px 24px rgba(0, 0, 0, 0.28)'
                }}
              >
                <div style={{
                  width: 56, height: 56, borderRadius: 14, flexShrink: 0,
                  background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '2.2rem', lineHeight: 1
                }}>
                  {lang.flag}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                    {lang.label}
                    {isLocked && <Lock size={14} color="var(--amber)" />}
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: 2 }}>
                    {isLocked ? 'Yakında eklenecek 🔒' : (lang.subtitle || lang.nativeName)}
                  </div>
                </div>
                {!isLocked && (
                  <div style={{
                    width: 34, height: 34, borderRadius: 10,
                    background: 'var(--cyan-glow)', color: 'var(--cyan)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <ChevronRight size={18} />
                  </div>
                )}
              </div>
            )

            return isLocked ? (
              <div key={lang.id}>{cardContent}</div>
            ) : (
              <Link key={lang.id} to={`/dil/${lang.id}`} style={{ textDecoration: 'none' }}>
                {cardContent}
              </Link>
            )
          })}
        </div>
      )}

      {/* Guest CTA */}
      {isGuest && (
        <div
          className="card"
          style={{
            marginTop: 32,
            borderColor: 'rgba(245, 158, 11, 0.35)',
            background: 'rgba(245, 158, 11, 0.08)',
            textAlign: 'center',
            padding: '24px'
          }}
        >
          <AlertCircle size={24} color="var(--amber)" style={{ marginBottom: 8 }} />
          <div style={{ fontWeight: 700, marginBottom: 6 }}>İlerlemenizi kaydedin</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 16 }}>
            Hesabınızla giriş yaparak tamamlama yüzdelerinizi, hata kelimelerinizi ve açtığınız seviyeleri kalıcı olarak saklayın.
          </div>
          <Link to="/giris" className="btn btn-amber" style={{ textDecoration: 'none' }}>
            Giriş Yap / Kayıt Ol
          </Link>
        </div>
      )}
    </div>
  )
}
