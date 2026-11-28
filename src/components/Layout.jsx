import React, { useState } from 'react'
import { Outlet, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { AlertTriangle, LogOut, User, ChevronDown, Settings, Instagram } from 'lucide-react'

export default function Layout() {
  const { user, profile, isGuest, isAdmin, logout } = useAuth()
  const [dropOpen, setDropOpen] = useState(false)

  const photoURL = profile?.photoURL || user?.photoURL
  const displayName = profile?.displayName || user?.displayName || 'Kullanıcı'
  const email = profile?.email || user?.email || ''

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
      {/* Guest Banner */}
      {isGuest && (
        <div className="guest-banner animate-slide-down">
          <AlertTriangle size={16} />
          Misafir modundasınız: Doğrularınız ve yanlışlarınız kaydedilmeyecektir.
        </div>
      )}

      {/* Navbar */}
      <nav className="navbar">
        <Link to="/" className="navbar-brand" style={{ gap: 14 }}>
          <img
            src="./img/logo.png"
            alt="XENONSTATE LEARNİNG"
            style={{
              height: 74,
              width: 'auto',
              objectFit: 'contain',
              transform: 'scale(1.15)',
              filter: 'drop-shadow(0 0 8px rgba(0, 210, 255, 0.35))'
            }}
          />
          <div style={{ width: '1px', height: 32, background: 'rgba(255, 255, 255, 0.18)' }} />
          <div style={{
            display: 'flex', flexDirection: 'column', lineHeight: 1.15,
            fontFamily: "'Space Grotesk', 'Inter', sans-serif"
          }}>
            <span style={{
              color: '#F8FAFC',
              WebkitTextFillColor: '#F8FAFC',
              background: 'none',
              fontSize: '1.05rem',
              fontWeight: 700,
              letterSpacing: '0.14em'
            }}>
              XENONSTATE
            </span>
            <span style={{
              color: '#38BDF8',
              WebkitTextFillColor: '#38BDF8',
              background: 'none',
              fontSize: '0.7rem',
              fontWeight: 700,
              letterSpacing: '0.32em',
              marginTop: 2
            }}>
              LEARNİNG
            </span>
          </div>
        </Link>

        {/* Right side: Turkish Flag + Ataturk + Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            title="Türkiye Cumhuriyeti & Mustafa Kemal Atatürk"
            style={{ display: 'flex', alignItems: 'center', gap: 10 }}
          >
            {/* Realistic Waving Turkish Flag SVG */}
            <svg width="48" height="32" viewBox="0 0 1200 800" style={{ borderRadius: 4, boxShadow: '0 3px 10px rgba(0,0,0,0.5)' }}>
              <defs>
                <linearGradient id="trWave" x1="0" y1="0" x2="1" y2="0.2">
                  <stop offset="0%" stopColor="#000" stopOpacity="0.18" />
                  <stop offset="25%" stopColor="#fff" stopOpacity="0.14" />
                  <stop offset="55%" stopColor="#000" stopOpacity="0.16" />
                  <stop offset="80%" stopColor="#fff" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#000" stopOpacity="0.22" />
                </linearGradient>
              </defs>
              <rect width="1200" height="800" fill="#E30A17" />
              <circle cx="425" cy="400" r="200" fill="#fff" />
              <circle cx="475" cy="400" r="160" fill="#E30A17" />
              <polygon
                fill="#fff"
                points="583,400 764,458.8 652.1,304.9 652.1,495.1 764,341.2"
              />
              <rect width="1200" height="800" fill="url(#trWave)" />
            </svg>
            {/* Ataturk Portrait */}
            <img
              src="./img/ataturk.jpg"
              alt="Mustafa Kemal Atatürk"
              style={{
                width: 44, height: 44, borderRadius: '50%',
                objectFit: 'cover', objectPosition: 'center top',
                border: '1.5px solid rgba(255, 255, 255, 0.25)'
              }}
            />
          </div>

          {/* Profile dropdown */}
          <div style={{ position: 'relative' }}>
          {isGuest ? (
            <Link to="/giris" className="btn btn-primary btn-sm">
              Giriş Yap
            </Link>
          ) : (
            <>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setDropOpen(o => !o)}
                style={{ gap: 8 }}
              >
                {photoURL
                  ? <img src={photoURL} alt="" style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid var(--cyan-dark)' }} />
                  : <User size={18} />
                }
                <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {displayName.split(' ')[0]}
                </span>
                <ChevronDown size={14} />
              </button>

              {dropOpen && (
                <div
                  className="card animate-fade-in"
                  style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                    minWidth: 220, zIndex: 200, padding: '8px 0'
                  }}
                  onMouseLeave={() => setDropOpen(false)}
                >
                  <div style={{ padding: '10px 16px 8px', borderBottom: '1px solid var(--border)', marginBottom: 4 }}>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{displayName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{email}</div>
                  </div>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="dropdown-item"
                      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', color: 'var(--amber)', fontSize: '0.88rem', textDecoration: 'none' }}
                      onClick={() => setDropOpen(false)}
                    >
                      <Settings size={15} /> Admin Paneli
                    </Link>
                  )}
                  <button
                    className="btn btn-ghost"
                    style={{ width: '100%', justifyContent: 'flex-start', borderRadius: 0, border: 'none', padding: '10px 16px', fontSize: '0.88rem', color: 'var(--red)' }}
                    onClick={() => { setDropOpen(false); logout() }}
                  >
                    <LogOut size={15} /> Çıkış Yap
                  </button>
                </div>
              )}
            </>
          )}
          </div>
        </div>
      </nav>

      {/* Page content */}
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(0, 210, 255, 0.14)',
        background: 'rgba(11, 18, 33, 0.78)',
        backdropFilter: 'blur(12px)',
        padding: '20px 24px',
        marginTop: 'auto',
        textAlign: 'center'
      }}>
        <div style={{
          maxWidth: 1000,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: '0.86rem',
            color: 'var(--text-secondary)'
          }}>
            <span>Tüm hakları saklıdır. <strong style={{ color: 'var(--text-primary)' }}>the_xenonstate</strong></span>
            <a
              href="https://www.instagram.com/the_xenonstate/"
              target="_blank"
              rel="noopener noreferrer"
              title="Instagram: @the_xenonstate"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--cyan)',
                transition: 'transform 0.15s ease'
              }}
            >
              <Instagram size={18} />
            </a>
          </div>

          <div style={{
            width: 120,
            height: 1,
            background: 'rgba(255, 255, 255, 0.1)'
          }} />

          <div style={{
            fontSize: '0.82rem',
            fontStyle: 'italic',
            color: 'var(--text-muted)',
            letterSpacing: '0.2px'
          }}>
            “Hayatta en hakiki mürşit ilimdir.” — <span style={{ color: 'var(--text-secondary)', fontStyle: 'normal', fontWeight: 600 }}>Mustafa Kemal Atatürk</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

