import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { adminBatchAddWords } from '../services/firestore'
import { Navigate } from 'react-router-dom'
import { Shield, Upload, CheckCircle, AlertCircle, Trash2 } from 'lucide-react'

const EXAMPLE_JSON = JSON.stringify([
  { dilId: "ingilizce", seviye: "A1-A2", kelime: "apple", anlam: "elma" },
  { dilId: "ingilizce", seviye: "A1-A2", kelime: "book", anlam: "kitap, rezervasyon" },
  { dilId: "rusca", seviye: "B1", kelime: "работа", anlam: "iş, çalışma" }
], null, 2)

export default function AdminPage() {
  const { isAdmin } = useAuth()
  const [jsonText, setJsonText] = useState('')
  const [parsed, setParsed] = useState(null)
  const [parseError, setParseError] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [statusMsg, setStatusMsg] = useState('')

  if (!isAdmin) return <Navigate to="/" replace />

  const handleParse = () => {
    setParseError('')
    setParsed(null)
    try {
      const data = JSON.parse(jsonText)
      if (!Array.isArray(data)) throw new Error('JSON bir dizi (array) olmalıdır.')
      // Validate fields
      const invalid = data.filter(w => !w.dilId || !w.seviye || !w.kelime || !w.anlam)
      if (invalid.length > 0) throw new Error(`${invalid.length} kayıtta eksik alan var (dilId, seviye, kelime, anlam zorunlu).`)
      setParsed(data)
    } catch (e) {
      setParseError(e.message)
    }
  }

  const handleUpload = async () => {
    if (!parsed) return
    setStatus('loading')
    setStatusMsg('')
    try {
      // Upload in batches of 450 (Firestore batch limit is 500)
      const batchSize = 450
      for (let i = 0; i < parsed.length; i += batchSize) {
        await adminBatchAddWords(parsed.slice(i, i + batchSize))
      }
      setStatus('success')
      setStatusMsg(`${parsed.length} kelime başarıyla Firestore'a yüklendi.`)
      setParsed(null)
      setJsonText('')
    } catch (e) {
      setStatus('error')
      setStatusMsg(`Hata: ${e.message}`)
    }
  }

  return (
    <div className="page-container" style={{ maxWidth: 760 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 10,
          background: 'var(--amber-bg)', border: '1.5px solid var(--amber)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Shield size={22} color="var(--amber)" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Admin Paneli</h1>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Kelime ve dil yönetimi</div>
        </div>
      </div>

      {/* Upload section */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Upload size={18} color="var(--cyan)" /> Toplu Kelime Yükleme (JSON)
        </h2>

        <div style={{ marginBottom: 12 }}>
          <label style={{ display: 'block', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 6 }}>
            JSON formatı (array):
          </label>
          <textarea
            value={jsonText}
            onChange={e => { setJsonText(e.target.value); setParsed(null); setParseError('') }}
            placeholder={EXAMPLE_JSON}
            rows={12}
            style={{ fontFamily: 'monospace', fontSize: '0.85rem', resize: 'vertical' }}
          />
        </div>

        {parseError && (
          <div style={{ background: 'var(--red-bg)', border: '1px solid var(--red)', borderRadius: 8, padding: '10px 14px', marginBottom: 12, color: 'var(--red)', fontSize: '0.88rem', display: 'flex', gap: 8 }}>
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} /> {parseError}
          </div>
        )}

        {parsed && (
          <div style={{ background: 'var(--green-bg)', border: '1px solid var(--green)', borderRadius: 8, padding: '10px 14px', marginBottom: 12, color: 'var(--green)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle size={16} /> {parsed.length} kelime hazır. Yüklemeye devam edebilirsiniz.
          </div>
        )}

        {status === 'success' && (
          <div style={{ background: 'var(--green-bg)', border: '1px solid var(--green)', borderRadius: 8, padding: '10px 14px', marginBottom: 12, color: 'var(--green)', fontSize: '0.88rem' }}>
            ✓ {statusMsg}
          </div>
        )}
        {status === 'error' && (
          <div style={{ background: 'var(--red-bg)', border: '1px solid var(--red)', borderRadius: 8, padding: '10px 14px', marginBottom: 12, color: 'var(--red)', fontSize: '0.88rem' }}>
            ✗ {statusMsg}
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn btn-outline" onClick={handleParse} disabled={!jsonText.trim()}>
            JSON'ı Doğrula
          </button>
          <button
            className="btn btn-primary"
            onClick={handleUpload}
            disabled={!parsed || status === 'loading'}
          >
            {status === 'loading' ? 'Yükleniyor...' : <><Upload size={15} /> Firestore'a Yükle</>}
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => { setJsonText(''); setParsed(null); setParseError(''); setStatus('idle') }}
          >
            <Trash2 size={15} /> Temizle
          </button>
        </div>
      </div>

      {/* JSON Schema reference */}
      <div className="card" style={{ borderColor: 'var(--border)' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 12 }}>📋 Kelime Belge Şeması</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            { field: 'dilId', type: 'string', desc: '"ingilizce", "rusca", "almanca"' },
            { field: 'seviye', type: 'string', desc: '"A1-A2", "B1", "B2", "C1", "C2"' },
            { field: 'kelime', type: 'string', desc: 'Hedef dildeki kelime' },
            { field: 'anlam', type: 'string', desc: 'Türkçe karşılık(lar), virgülle ayrılır' }
          ].map(r => (
            <div key={r.field} style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: '10px 14px' }}>
              <div style={{ fontFamily: 'monospace', color: 'var(--cyan)', fontSize: '0.88rem', marginBottom: 2 }}>{r.field}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{r.desc}</div>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 16, color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          💡 Yeni bir dil eklemek için <code style={{ background: 'var(--bg-secondary)', padding: '1px 6px', borderRadius: 4 }}>meta/diller</code> Firestore belgesini güncelleyin (liste alanı).
        </p>
      </div>
    </div>
  )
}

