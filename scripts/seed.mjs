// scripts/seed.mjs — Run once to populate initial word data from dil/all-words.json
// Usage: node scripts/seed.mjs
// Requires: npm install firebase-admin  (run from project root)
// Place your Firebase service account key at ./service-account.json

import { initializeApp, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { readFileSync } from 'fs'

// ─── 1. Initialize ───────────────────────────────────────
const serviceAccount = JSON.parse(readFileSync('./service-account.json', 'utf8'))
initializeApp({ credential: cert(serviceAccount) })
const db = getFirestore()

// ─── 2. Load words from dil/all-words.json ───────────────
const words = JSON.parse(readFileSync('./dil/all-words.json', 'utf8'))

// Language metadata
const langMeta = {
  liste: [
    { id: 'ingilizce', label: 'İngilizce', flag: '🇬🇧', nativeName: 'English' },
    { id: 'rusca',     label: 'Rusça',     flag: '🇷🇺', nativeName: 'Русский' },
    { id: 'almanca',   label: 'Almanca',   flag: '🇩🇪', nativeName: 'Deutsch' }
  ]
}

// ─── 3. Upload ───────────────────────────────────────────
async function seed() {
  console.log(`Seeding ${words.length} words...`)

  // Upload meta
  await db.collection('meta').doc('diller').set(langMeta)
  console.log('✓ Language metadata uploaded.')

  // Upload words in batches of 450
  const batchSize = 450
  let count = 0
  for (let i = 0; i < words.length; i += batchSize) {
    const batch = db.batch()
    words.slice(i, i + batchSize).forEach(word => {
      const ref = db.collection('kelimeler').doc()
      batch.set(ref, { ...word, createdAt: new Date() })
    })
    await batch.commit()
    count += Math.min(batchSize, words.length - i)
    console.log(`✓ ${count}/${words.length} words uploaded.`)
  }

  console.log('✅ Seeding complete!')
  process.exit(0)
}

seed().catch(e => { console.error(e); process.exit(1) })
