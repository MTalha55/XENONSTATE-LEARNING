import React, { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { fetchAllErrorWords, getLocalErrorWords, recordResult } from '../services/firestore'
import TypingPractice from '../components/TypingPractice'
import FlashCard from '../components/FlashCard'
import { ArrowLeft, BookOpen, Keyboard, Trophy, RefreshCw, AlertTriangle } from 'lucide-react'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function ErrorReviewPage() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [words, setWords] = useState([])
  const [shuffled, setShuffled] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('kart')
  const [currentIdx, setCurrentIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [sessionStats, setSessionStats] = useState({ dogru: 0, yanlis: 0 })
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    const ids = Array.from(new Set([...(profile?.errorWords || []), ...getLocalErrorWords(user.uid)]))
    fetchAllErrorWords(user.uid, ids)
      .then(data => {
        setWords(data)
        setShuffled(shuffle(data))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user, profile])

  useEffect(() => {
    setCurrentIdx(0)
    setFlipped(false)
    setSessionStats({ dogru: 0, yanlis: 0 })
    setFinished(false)
    setShuffled(shuffle(words))
  }, [tab])

  const currentWord = shuffled[currentIdx]

  const handleFlip = () => setFlipped(f => !f)
  const handleNext = () => {
    setFlipped(false)
    if (currentIdx + 1 >= shuffled.length) setFinished(true)
    else setCurrentIdx(i => i + 1)
  }

  const handleTypingResult = useCallback(async (correct) => {
    setSessionStats(s => ({
      dogru: s.dogru + (correct ? 1 : 0),
      yanlis: s.yanlis + (correct ? 0 : 1)
    }))
    if (user && currentWord) {
      await recordResult(user.uid, currentWord.dilId, currentWord.seviye, currentWord.id, correct).catch(() => {})
    }
    setTimeout(() => {
      if (currentIdx + 1 >= shuffled.length) setFinished(true)
      else setCurrentIdx(i => i + 1)
    }, 1200)
  }, [currentIdx, shuffled.length, currentWord, user])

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

  if (words.length === 0) return (
    <div className="page-container" style={{ textAlign: 'center', maxWidth: 500 }}>
      <div style={{ fontSize: '3rem', marginBottom: 16 }}>🎉</div>
      <h2 style={{ marginBottom: 8 }}>Hata havuzunuz boş!</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
        Hiç hatalı kelime yok. Harika gidiyorsunuz!
      </p>
      <Link to="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>
        Ana Sayfaya Dön
      </Link>
    </div>
  )

  return (
    <div className="page-container" style={{ maxWidth: 600 }}>
      <Link
        to="/"
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.88rem', marginBottom: 20 }}
      >
        <ArrowLeft size={15} /> Ana Sayfa
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <AlertTriangle size={22} color="var(--red)" />
        <div>
          <h1 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Hata Tekrarı</h1>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{words.length} hatalı kelime</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 16, fontSize: '0.88rem' }}>
          <span style={{ color: 'var(--green)' }}>✓ {sessionStats.dogru}</span>
          <span style={{ color: 'var(--red)' }}>✗ {sessionStats.yanlis}</span>
        </div>
      </div>

      <div className="tab-nav">
        <button className={`tab-btn ${tab === 'kart' ? 'active' : ''}`} onClick={() => setTab('kart')}>
          <BookOpen size={16} /> Kartlar
        </button>
        <button className={`tab-btn ${tab === 'yazma' ? 'active' : ''}`} onClick={() => setTab('yazma')}>
          <Keyboard size={16} /> Yazma
        </button>
      </div>

      {finished ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px', borderColor: 'var(--green)' }}>
          <Trophy size={48} color="var(--amber)" style={{ marginBottom: 16 }} />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 24 }}>Hata Tekrarı Tamamlandı!</h2>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-outline" onClick={restart}>
              <RefreshCw size={15} /> Tekrar
            </button>
            <Link to="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>Ana Sayfa</Link>
          </div>
        </div>
      ) : tab === 'kart' ? (
        <FlashCard
          word={currentWord}
          dilId={currentWord?.dilId}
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
          dilId={currentWord?.dilId}
          onResult={handleTypingResult}
          index={currentIdx}
          total={shuffled.length}
        />
      )}
    </div>
  )
}

