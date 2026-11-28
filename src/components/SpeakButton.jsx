import React from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Volume2 } from 'lucide-react'

// Language to BCP-47 locale map for Web Speech API
const LANG_LOCALES = {
  ingilizce: 'en-US',
  rusca: 'ru-RU',
  almanca: 'de-DE',
  fransizca: 'fr-FR',
  ispanyolca: 'es-ES',
  italyanca: 'it-IT',
  japonca: 'ja-JP',
  korece: 'ko-KR',
  cince: 'zh-CN'
}

export function useSpeech(dilId) {
  const speak = (text) => {
    if (!window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = LANG_LOCALES[dilId] || 'en-US'
    utter.rate = 0.9
    utter.pitch = 1
    window.speechSynthesis.speak(utter)
  }
  return speak
}

export function SpeakButton({ text, dilId, style }) {
  const speak = useSpeech(dilId)
  return (
    <button
      className="btn btn-ghost btn-icon btn-sm"
      title="Sesli Telaffuz"
      style={style}
      onClick={(e) => {
        e.stopPropagation()
        speak(text)
      }}
    >
      <Volume2 size={16} color="var(--cyan)" />
    </button>
  )
}

