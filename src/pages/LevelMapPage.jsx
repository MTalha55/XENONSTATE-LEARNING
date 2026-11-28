import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { getUserProgress, getLocalErrorWords } from '../services/firestore'
import {
  Lock, Unlock, ChevronRight, ArrowLeft,
  BookOpen, AlertTriangle, Zap, BarChart3
} from 'lucide-react'

const LEVELS = ['A1-A2', 'B1', 'B2', 'C1', 'C2']

const LEVEL_DESC = {
  'A1-A2': 'Başlangıç',
  'B1': 'Orta Düzey',
  'B2': 'Orta-İleri',
  'C1': 'İleri Düzey',
  'C2': 'Ustalık'
}

const LEVEL_TOTALS = {
  ingilizce: { 'A1-A2': 1924, 'B1': 685, 'B2': 1549, 'C1': 795, 'C2': 0 }
}

const LANG_FLAGS = {
  ingilizce: '🇬🇧', rusca: '🇷🇺', almanca: '🇩🇪',
  fransizca: '🇫🇷', ispanyolca: '🇪🇸', italyanca: '🇮🇹'
}
const LANG_LABELS = {
  ingilizce: 'İngilizce', rusca: 'Rusça', almanca: 'Almanca',
  fransizca: 'Fransızca', ispanyolca: 'İspanyolca', italyanca: 'İtalyanca'
}

export default function LevelMapPage() {
  const { dilId } = useParams()
  const { user, profile, isGuest } = useAuth()
  const [progress, setProgress] = useState({})
  const [loading, setLoading] = useState(true)

  const unlockedLevels = isGuest
    ? ['A1-A2', 'B1']
    : Array.from(new Set(['A1-A2', 'B1', ...(profile?.unlockedLevels?.[dilId] || [])]))

  useEffect(() => {
    if (isGuest || !user) {
      setLoading(false)
      return
    }
    getUserProgress(user.uid, dilId)
      .then(setProgress)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user, dilId, profile])

  const getTamamlanan = (seviye) => progress[seviye]?.tamamlanan?.length || 0
  const getDogru = (seviye) => progress[seviye]?.dogru || 0
  const getYanlis = (seviye) => progress[seviye]?.yanlis || 0
  const getPercent = (seviye) => {
    const total = LEVEL_TOTALS[dilId]?.[seviye] || 0
    if (!total) return 0
    return Math.min(100, Math.round((getTamamlanan(seviye) / total) * 100))
  }
  const isUnlocked = (seviye) => unlockedLevels.includes(seviye)

  const totalWords = Object.values(LEVEL_TOTALS[dilId] || {}).reduce((a, b) => a + b, 0)
  const totalCompleted = LEVELS.reduce((sum, s) => sum + getTamamlanan(s), 0)
  const totalDogru = LEVELS.reduce((sum, s) => sum + getDogru(s), 0)
  const totalYanlis = LEVELS.reduce((sum, s) => sum + getYanlis(s), 0)
  const overallPercent = totalWords > 0 ? Math.min(100, Math.round((totalCompleted / totalWords) * 100)) : 0
  const errorCount = user ? Array.from(new Set([...(profile?.errorWords || []), ...getLocalErrorWords(user.uid)])).length : 0

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
      <div className="spinner" />
    </div>
  )

  return (
    <div className="page-container" style={{ maxWidth: 740 }}>
      {/* Back */}
      <Link
        to="/"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.88rem', marginBottom: 24 }}
      >
        <ArrowLeft size={15} /> Dil Seçimine Dön
      </Link>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
        <div style={{ fontSize: '3rem' }}>{LANG_FLAGS[dilId] || '🌍'}</div>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{LANG_LABELS[dilId] || dilId}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Seviye haritası, ilerleme ve hatalar</p>
        </div>
      </div>

      {/* Progress & Errors Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14, marginBottom: 24 }}>
        {/* Progress Card */}
        <div className="card" style={{ padding: '18px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.95rem' }}>
              <BarChart3 size={18} color="var(--cyan)" /> İlerleme
            </span>
            <span style={{ fontWeight: 800, color: 'var(--cyan)' }}>%{overallPercent}</span>
          </div>
          <div className="progress-bar" style={{ marginBottom: 10 }}>
            <div className="progress-fill" style={{ width: `${overallPercent}%` }} />
          </div>
          {isGuest ? (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              İlerleme kaydı için giriş yapın.
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 14, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span style={{ color: 'var(--green)' }}>✓ {totalDogru} doğru</span>
              <span style={{ color: 'var(--red)' }}>✗ {totalYanlis} yanlış</span>
              <span>{totalCompleted} / {totalWords} kelime</span>
            </div>
          )}
        </div>

        {/* Errors Card */}
        <div className="card" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '0.95rem' }}>
              <AlertTriangle size={18} color="var(--red)" /> Yanlışlarım
            </span>
            {!isGuest && <span className="badge badge-red">{errorCount} kelime</span>}
          </div>
          {isGuest ? (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Hata havuzu yalnızca kayıtlı kullanıcılara açıktır.
            </div>
          ) : errorCount > 0 ? (
            <Link to="/hatalarim" className="btn btn-danger btn-sm" style={{ textDecoration: 'none', width: '100%' }}>
              <AlertTriangle size={14} /> Hatalarımı Tekrar Et
            </Link>
          ) : (
            <div style={{ fontSize: '0.82rem', color: 'var(--green)' }}>
              Harika! Şu an hatalı kelimeniz yok.
            </div>
          )}
        </div>
      </div>

      {/* Level list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {LEVELS.map((seviye) => {
          const unlocked = isUnlocked(seviye)
          const dogru = getDogru(seviye)
          const yanlis = getYanlis(seviye)
          const tamamlanan = getTamamlanan(seviye)
          const pct = getPercent(seviye)
          const lvlTotal = LEVEL_TOTALS[dilId]?.[seviye] || 0

          return (
            <div
              key={seviye}
              className="card"
              style={{
                borderColor: unlocked ? (tamamlanan > 0 ? 'var(--green)' : 'var(--cyan-dark)') : 'var(--border)',
                opacity: unlocked ? 1 : 0.72
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                {/* Lock icon */}
                <div style={{
                  width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: unlocked ? 'var(--green-bg)' : 'var(--amber-bg)',
                  border: `1.5px solid ${unlocked ? 'var(--green)' : 'var(--amber)'}`
                }}>
                  {unlocked
                    ? <Unlock size={18} color="var(--green)" />
                    : <Lock size={18} color="var(--amber)" />
                  }
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontWeight: 700 }}>{seviye}</span>
                    <span className="badge badge-muted">{LEVEL_DESC[seviye]}</span>
                    {!isGuest && unlocked && lvlTotal > 0 && (
                      <span style={{ fontSize: '0.78rem', color: 'var(--cyan)', fontWeight: 700, marginLeft: 'auto' }}>
                        %{pct}
                      </span>
                    )}
                  </div>
                  {!isGuest && unlocked && lvlTotal > 0 && (
                    <div className="progress-bar" style={{ marginBottom: 6 }}>
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  )}
                  {!isGuest && unlocked && (
                    <div style={{ display: 'flex', gap: 12, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      <span style={{ color: 'var(--green)' }}>✓ {dogru} doğru</span>
                      <span style={{ color: 'var(--red)' }}>✗ {yanlis} yanlış</span>
                      <span>{tamamlanan}{lvlTotal ? ` / ${lvlTotal}` : ''} tamamlanan</span>
                    </div>
                  )}
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
                  {!isGuest && !unlocked && (
                    <Link
                      to={`/dil/${dilId}/seviye/${seviye}/sinav`}
                      className="btn btn-amber btn-sm"
                      style={{ textDecoration: 'none' }}
                    >
                      <Zap size={13} /> Seviyeyi Atla
                    </Link>
                  )}
                  {unlocked && (
                    <Link
                      to={`/dil/${dilId}/seviye/${seviye}/calis`}
                      className="btn btn-primary btn-sm"
                      style={{ textDecoration: 'none' }}
                    >
                      <BookOpen size={13} /> Çalış <ChevronRight size={13} />
                    </Link>
                  )}
                  {!unlocked && isGuest && (
                    <span className="badge badge-amber" style={{ padding: '8px 14px' }}>
                      <Lock size={12} /> Kilitli
                    </span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
