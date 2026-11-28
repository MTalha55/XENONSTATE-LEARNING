import React, { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { fetchWords, recordResult } from '../services/firestore'
import FlashCard from '../components/FlashCard'
import TypingPractice from '../components/TypingPractice'
import { ArrowLeft, BookOpen, Keyboard, Trophy, RefreshCw } from 'lucide-react'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function StudyPage() {
  const { dilId, seviye } = useParams()
  const navigate = useNavigate()
  const { user, isGuest, refreshProfile } = useAuth()

  const SET_SIZE = 50
  const [words, setWords] = useState([])
  const [setIndex, setSetIndex] = useState(0)
  const [shuffled, setShuffled] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tab, setTab] = useState('kart') // 'kart' | 'yazma'
  const [currentIdx, setCurrentIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [sessionStats, setSessionStats] = useState({ dogru: 0, yanlis: 0 })
  const [finished, setFinished] = useState(false)

  const totalSets = Math.max(1, Math.ceil(words.length / SET_SIZE))

  useEffect(() => {
    setLoading(true)
    fetchWords(dilId, seviye)
      .then(data => {
        setWords(data)
        setSetIndex(0)
        setShuffled(data.slice(0, SET_SIZE))
        setLoading(false)
      })
      .catch(e => {
        setError('Kelimeler yüklenirken hata oluştu.')
        setLoading(false)
      })
  }, [dilId, seviye])

  // Reset session when tab or set changes
  useEffect(() => {
    const start = setIndex * SET_SIZE
    const slice = words.slice(start, start + SET_SIZE)
    setCurrentIdx(0)
    setFlipped(false)
    setSessionStats({ dogru: 0, yanlis: 0 })
    setFinished(false)
    setShuffled(slice)
  }, [tab, setIndex, words])

  const currentWord = shuffled[currentIdx]

  const handleFlip = () => setFlipped(f => !f)

  const finishSession = async () => {
    if (!isGuest && user) {
      await refreshProfile().catch(() => {})
    }
    setFinished(true)
  }

  const handleNext = () => {
    setFlipped(false)
    if (currentIdx + 1 >= shuffled.length) {
      finishSession()
    } else {
      setCurrentIdx(i => i + 1)
    }
  }

  const handleTypingResult = useCallback(async (correct) => {
    setSessionStats(s => ({
      dogru: s.dogru + (correct ? 1 : 0),
      yanlis: s.yanlis + (correct ? 0 : 1)
    }))
    if (!isGuest && user) {
      await recordResult(user.uid, dilId, seviye, currentWord.id, correct).catch(() => {})
    }
    // Auto-advance after short delay
    setTimeout(() => {
      if (currentIdx + 1 >= shuffled.length) {
        finishSession()
      } else {
        setCurrentIdx(i => i + 1)
      }
    }, 1200)
  }, [currentIdx, shuffled.length, currentWord, isGuest, user, dilId, seviye])

  const restart = () => {
    setShuffled(shuffle(words))
    setCurrentIdx(0)
    setFlipped(false)
    setSessionStats({ dogru: 0, yanlis: 0 })
    setFinished(false)
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
      <div className="spinner" />
    </div>
  )

  if (error) return (
    <div className="page-container" style={{ textAlign: 'center' }}>
      <p style={{ color: 'var(--red)', marginBottom: 16 }}>{error}</p>
      <button className="btn btn-ghost" onClick={() => navigate(-1)}>Geri Dön</button>
    </div>
  )

  if (words.length === 0) return (
    <div className="page-container" style={{ textAlign: 'center' }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
        Bu seviyede henüz kelime bulunmuyor.
      </p>
      <button className="btn btn-ghost" onClick={() => navigate(-1)}>Geri Dön</button>
    </div>
  )

  return (
    <div className="page-container" style={{ maxWidth: 600 }}>
      {/* Back */}
      <Link
        to={`/dil/${dilId}`}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.88rem', marginBottom: 20 }}
      >
        <ArrowLeft size={15} /> {dilId} Seviyeleri
      </Link>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{seviye} Kelime Çalışması</h1>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{words.length} kelime</div>
        </div>
        {!isGuest && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.88rem' }}>
            <span style={{ color: 'var(--green)' }}>✓ {sessionStats.dogru}</span>
            <span style={{ color: 'var(--red)' }}>✗ {sessionStats.yanlis}</span>
            {!finished && (
              <button type="button" className="btn btn-outline btn-sm" onClick={finishSession}>
                Alıştırmayı Bitir
              </button>
            )}
          </div>
        )}
        {isGuest && !finished && (
          <button type="button" className="btn btn-outline btn-sm" onClick={finishSession}>
            Alıştırmayı Bitir
          </button>
        )}
      </div>

      {/* Set selector (50-word packs) */}
      {totalSets > 1 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>
            Çalışma Seti ({SET_SIZE}'şer kelime):
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', maxHeight: 96, overflowY: 'auto', paddingBottom: 4 }}>
            {Array.from({ length: totalSets }, (_, i) => (
              <button
                key={i}
                type="button"
                className={`btn btn-sm ${setIndex === i ? 'btn-primary' : 'btn-ghost'}`}
                style={{ minHeight: 32, padding: '4px 10px', fontSize: '0.78rem' }}
                onClick={() => setSetIndex(i)}
              >
                Set {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tab nav */}
      <div className="tab-nav">
        <button
          className={`tab-btn ${tab === 'kart' ? 'active' : ''}`}
          onClick={() => setTab('kart')}
        >
          <BookOpen size={16} /> Aşama 1: Kartlar
        </button>
        <button
          className={`tab-btn ${tab === 'yazma' ? 'active' : ''}`}
          onClick={() => setTab('yazma')}
        >
          <Keyboard size={16} /> Aşama 2: Yazma
        </button>
      </div>

      {/* Content */}
      {finished ? (
        <div
          className="card"
          style={{ textAlign: 'center', padding: '48px 24px', borderColor: 'var(--green)' }}
        >
          <Trophy size={48} color="var(--amber)" style={{ marginBottom: 16 }} />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 8 }}>Oturum Tamamlandı!</h2>
          {!isGuest && (
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'center', gap: 24 }}>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--green)' }}>{sessionStats.dogru}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Doğru</div>
              </div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--red)' }}>{sessionStats.yanlis}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Yanlış</div>
              </div>
            </div>
          )}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-outline" onClick={restart}>
              <RefreshCw size={15} /> Tekrar Başla
            </button>
            <Link
              to={`/dil/${dilId}`}
              className="btn btn-primary"
              style={{ textDecoration: 'none' }}
            >
              Seviye Haritası
            </Link>
          </div>
        </div>
      ) : tab === 'kart' ? (
        <FlashCard
          word={currentWord}
          dilId={dilId}
          flipped={flipped}
          onFlip={handleFlip}
          onNext={handleNext}
          index={currentIdx}
          total={shuffled.length}
        />
      ) : (
        <TypingPractice
          key={currentIdx}
          word={currentWord}
          dilId={dilId}
          onResult={handleTypingResult}
          index={currentIdx}
          total={shuffled.length}
        />
      )}
    </div>
  )
}

