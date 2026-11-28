import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { fetchWords, unlockLevel } from '../services/firestore'
import { SpeakButton } from '../components/SpeakButton'
import { ArrowLeft, Trophy, XCircle, Zap } from 'lucide-react'

const PASS_THRESHOLD = 0.80
const QUESTION_COUNT = 20

function normalize(str) {
  return str.trim().toLowerCase()
}
function checkAnswer(input, anlam) {
  return anlam.split(',').map(a => normalize(a)).includes(normalize(input))
}
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function LevelTestPage() {
  const { dilId, seviye } = useParams()
  const navigate = useNavigate()
  const { user, refreshProfile } = useAuth()

  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [input, setInput] = useState('')
  const [ansState, setAnsState] = useState('idle') // idle | correct | wrong
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [unlocking, setUnlocking] = useState(false)
  const [unlocked, setUnlocked] = useState(false)

  useEffect(() => {
    fetchWords(dilId, seviye)
      .then(words => {
        const q = shuffle(words).slice(0, QUESTION_COUNT)
        setQuestions(q)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [dilId, seviye])

  const currentQ = questions[currentIdx]
  const totalQ = questions.length

  const handleCheck = async () => {
    if (!input.trim()) return
    const correct = checkAnswer(input, currentQ.anlam)
    setAnsState(correct ? 'correct' : 'wrong')
    if (correct) setScore(s => s + 1)
  }

  const handleNext = () => {
    setInput('')
    setAnsState('idle')
    if (currentIdx + 1 >= totalQ) {
      setFinished(true)
      handleFinish()
    } else {
      setCurrentIdx(i => i + 1)
    }
  }

  const handleFinish = async () => {
    const pct = (score + (ansState === 'correct' ? 1 : 0)) / totalQ
    if (pct >= PASS_THRESHOLD && user) {
      setUnlocking(true)
      await unlockLevel(user.uid, dilId, seviye).catch(() => {})
      await refreshProfile().catch(() => {})
      setUnlocked(true)
      setUnlocking(false)
    }
  }

  const passed = finished && (score / totalQ) >= PASS_THRESHOLD
  const pctScore = totalQ > 0 ? Math.round((score / totalQ) * 100) : 0

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
      <div className="spinner" />
    </div>
  )

  if (questions.length === 0) return (
    <div className="page-container" style={{ textAlign: 'center' }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>Bu seviyede sınav sorusu bulunamadı.</p>
      <button className="btn btn-ghost" onClick={() => navigate(-1)}>Geri Dön</button>
    </div>
  )

  if (finished) return (
    <div className="page-container" style={{ maxWidth: 500, textAlign: 'center' }}>
      {passed ? (
        <>
          <Trophy size={56} color="var(--amber)" style={{ marginBottom: 20 }} />
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--green)', marginBottom: 8 }}>
            Tebrikler! Geçtiniz 🎉
          </h1>
          <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>%{pctScore}</div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            {seviye} seviyesi kilidi açıldı!
          </p>
          {unlocking && <div className="spinner" style={{ margin: '0 auto 16px' }} />}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <Link to={`/dil/${dilId}`} className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Seviye Haritasına Dön
            </Link>
          </div>
        </>
      ) : (
        <>
          <XCircle size={56} color="var(--red)" style={{ marginBottom: 20 }} />
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--red)', marginBottom: 8 }}>
            Geçemediniz
          </h1>
          <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>%{pctScore}</div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>
            Geçme eşiği: %{PASS_THRESHOLD * 100}
          </p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 24 }}>
            Önce bu seviyenin kelimelerini çalışmanızı öneririz.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <Link to={`/dil/${dilId}/seviye/${seviye}/calis`} className="btn btn-primary" style={{ textDecoration: 'none' }}>
              Kelimeleri Çalış
            </Link>
            <Link to={`/dil/${dilId}`} className="btn btn-ghost" style={{ textDecoration: 'none' }}>
              Geri Dön
            </Link>
          </div>
        </>
      )}
    </div>
  )

  return (
    <div className="page-container" style={{ maxWidth: 560 }}>
      <Link
        to={`/dil/${dilId}`}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.88rem', marginBottom: 20 }}
      >
        <ArrowLeft size={15} /> Geri Dön
      </Link>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={18} color="var(--amber)" />
            <h1 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{seviye} Seviye Atlama Sınavı</h1>
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            En az %{PASS_THRESHOLD * 100} başarı gerekli
          </div>
        </div>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          {currentIdx + 1} / {totalQ}
        </div>
      </div>

      {/* Progress */}
      <div className="progress-bar" style={{ marginBottom: 24 }}>
        <div className="progress-fill" style={{ width: `${((currentIdx) / totalQ) * 100}%`, background: 'linear-gradient(90deg, var(--amber-dark), var(--amber))' }} />
      </div>

      {/* Score */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, fontSize: '0.85rem' }}>
        <span style={{ color: 'var(--green)' }}>✓ {score} doğru</span>
        <span style={{ color: 'var(--red)' }}>✗ {currentIdx - score} yanlış</span>
      </div>

      {/* Question card */}
      <div
        className="card"
        style={{
          textAlign: 'center', padding: '32px 24px', marginBottom: 20, position: 'relative',
          borderColor: ansState === 'correct' ? 'var(--green)' : ansState === 'wrong' ? 'var(--red)' : 'var(--border)'
        }}
      >
        <SpeakButton
          text={currentQ.kelime}
          dilId={dilId}
          style={{ position: 'absolute', top: 12, right: 12 }}
        />
        <div style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: 8 }}>{currentQ.kelime}</div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Türkçe anlamını yazın</div>
      </div>

      {/* Input */}
      <input
        type="text"
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') ansState === 'idle' ? handleCheck() : handleNext()
        }}
        disabled={ansState !== 'idle'}
        placeholder="Türkçe anlamı..."
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        style={{
          fontSize: '1.05rem', textAlign: 'center', marginBottom: 16,
          borderColor: ansState === 'correct' ? 'var(--green)' : ansState === 'wrong' ? 'var(--red)' : undefined
        }}
        autoFocus
      />

      {ansState === 'wrong' && (
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Doğru anlam: <strong style={{ color: 'var(--green)' }}>{currentQ.anlam}</strong>
          </span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        {ansState === 'idle' ? (
          <button className="btn btn-amber" onClick={handleCheck} disabled={!input.trim()}>
            Kontrol Et
          </button>
        ) : (
          <button className="btn btn-primary" onClick={handleNext}>
            {currentIdx + 1 >= totalQ ? 'Sonucu Gör' : 'Sonraki →'}
          </button>
        )}
      </div>
    </div>
  )
}

