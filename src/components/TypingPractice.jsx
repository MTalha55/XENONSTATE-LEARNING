import React, { useState, useRef } from 'react'
import { SpeakButton } from './SpeakButton'
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react'

function normalize(str) {
  return str.trim().toLowerCase()
}

function checkAnswer(input, anlam) {
  const alternatives = anlam.split(',').map(a => normalize(a))
  return alternatives.includes(normalize(input))
}

export default function TypingPractice({ word, dilId, onResult, index, total }) {
  const [input, setInput] = useState('')
  const [state, setState] = useState('idle') // idle | correct | wrong
  const inputRef = useRef(null)

  const handleCheck = () => {
    if (!input.trim()) return
    const correct = checkAnswer(input, word.anlam)
    setState(correct ? 'correct' : 'wrong')
    onResult(correct)
  }

  const handleNext = () => {
    setState('idle')
    setInput('')
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (state === 'idle') handleCheck()
      else handleNext()
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        {index + 1} / {total}
      </div>

      {/* Word display */}
      <div
        className="card"
        style={{
          width: '100%', maxWidth: 480, textAlign: 'center',
          padding: '32px 24px', position: 'relative',
          borderColor: state === 'correct' ? 'var(--green)' : state === 'wrong' ? 'var(--red)' : 'var(--border)'
        }}
      >
        <SpeakButton
          text={word.kelime}
          dilId={dilId}
          style={{ position: 'absolute', top: 12, right: 12 }}
        />
        <div style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: 8 }}>
          {word.kelime}
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Türkçe anlamını yazın
        </div>
      </div>

      {/* Input */}
      <div style={{ width: '100%', maxWidth: 480 }}>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={state !== 'idle'}
          placeholder="Türkçe anlamı..."
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          style={{
            fontSize: '1.1rem',
            textAlign: 'center',
            borderColor: state === 'correct' ? 'var(--green)' : state === 'wrong' ? 'var(--red)' : undefined
          }}
          autoFocus
        />
      </div>

      {/* Feedback */}
      {state === 'correct' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--green)', fontWeight: 600 }}>
          <CheckCircle size={20} /> Doğru!
        </div>
      )}
      {state === 'wrong' && (
        <div style={{ textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--red)', fontWeight: 600, marginBottom: 6 }}>
            <XCircle size={20} /> Yanlış
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Doğru anlam: <strong style={{ color: 'var(--green)' }}>{word.anlam}</strong>
          </div>
        </div>
      )}

      {/* Action buttons */}
      {state === 'idle' ? (
        <button className="btn btn-primary" onClick={handleCheck} disabled={!input.trim()}>
          Kontrol Et
        </button>
      ) : (
        <button className="btn btn-primary" onClick={handleNext}>
          <ArrowRight size={16} /> Sonraki
        </button>
      )}
    </div>
  )
}

