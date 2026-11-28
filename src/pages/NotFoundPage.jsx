import React from 'react'
import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <div style={{
      minHeight: '100dvh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', textAlign: 'center', padding: 24
    }}>
      <div>
        <div style={{ fontSize: '5rem', marginBottom: 16 }}>🌌</div>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 8 }}>Sayfa Bulunamadı</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          Aradığınız sayfa mevcut değil ya da taşındı.
        </p>
        <Link to="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>
          <Home size={16} /> Ana Sayfaya Dön
        </Link>
      </div>
    </div>
  )
}

