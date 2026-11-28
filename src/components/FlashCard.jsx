import React from 'react'
import { SpeakButton } from './SpeakButton'
import { RotateCcw } from 'lucide-react'

// Flip card for Phase 1
export default function FlashCard({ word, dilId, flipped, onFlip, onNext, index, total }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        {index + 1} / {total}
      </div>

      <div
        className={`flip-card ${flipped ? 'flipped' : ''}`}
        onClick={onFlip}
        style={{ width: '100%', maxWidth: 480, minHeight: 240 }}
      >
        <div className="flip-card-inner" style={{ minHeight: 240 }}>
          {/* FRONT */}
          <div
            className="flip-card-front card"
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', minHeight: 240, position: 'relative',
              borderColor: 'var(--cyan-dark)', cursor: 'pointer'
            }}
          >
            <SpeakButton
              text={word.kelime}
              dilId={dilId}
              style={{ position: 'absolute', top: 12, right: 12 }}
            />
            <div style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: 1, textAlign: 'center' }}>
              {word.kelime}
            </div>
            <div style={{ marginTop: 12, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Çevirmek için tıkla
            </div>
          </div>

          {/* BACK */}
          <div
            className="flip-card-back card"
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', minHeight: 240, background: 'var(--bg-secondary)',
              borderColor: 'var(--green)', cursor: 'pointer'
            }}
          >
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--green)', textAlign: 'center' }}>
              {word.anlam}
            </div>
            <div style={{ marginTop: 8, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {word.kelime}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12 }}>
        <button className="btn btn-ghost" onClick={onFlip}>
          <RotateCcw size={15} /> Çevir
        </button>
        <button className="btn btn-primary" onClick={onNext}>
          Sonraki →
        </button>
      </div>
    </div>
  )
}

