import {
  collection,
  query,
  where,
  getDocs,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  increment,
  getDoc,
  setDoc,
  serverTimestamp,
  writeBatch,
  addDoc
} from 'firebase/firestore'
import { db } from '../firebase'

// ── Words ──────────────────────────────────────────────
export async function fetchWords(dilId, seviye) {
  try {
    const q = query(
      collection(db, 'kelimeler'),
      where('dilId', '==', dilId),
      where('seviye', '==', seviye)
    )
    const snap = await getDocs(q)
    if (!snap.empty) {
      return snap.docs.map(d => ({ id: d.id, ...d.data() }))
    }
  } catch {
    // Fallback to local JSON if Firestore is not seeded/indexed yet
  }

  if (dilId === 'ingilizce') {
    const fileMap = {
      'A1-A2': './data/a1-a2.json',
      'B1': './data/b1.json',
      'B2': './data/b2.json',
      'C1': './data/c1.json'
    }
    const url = fileMap[seviye]
    if (url) {
      const res = await fetch(url)
      if (res.ok) {
        const data = await res.json()
        return data.map((w, i) => ({ id: `${seviye}-${i}`, ...w }))
      }
    }
  }

  return []
}

export async function fetchAllErrorWords(uid, errorWordIds) {
  if (!errorWordIds || errorWordIds.length === 0) return []
  const localIds = []
  const firestoreIds = []
  for (const id of errorWordIds) {
    if (/^(A1-A2|B1|B2|C1)-\d+$/.test(id)) localIds.push(id)
    else firestoreIds.push(id)
  }

  const results = []

  // Resolve local JSON word IDs (e.g. "A1-A2-0")
  if (localIds.length > 0) {
    const fileMap = {
      'A1-A2': './data/a1-a2.json',
      'B1': './data/b1.json',
      'B2': './data/b2.json',
      'C1': './data/c1.json'
    }
    const neededLevels = Array.from(new Set(localIds.map(id => id.replace(/-\d+$/, ''))))
    const levelData = {}
    await Promise.all(neededLevels.map(async lvl => {
      try {
        const res = await fetch(fileMap[lvl])
        if (res.ok) levelData[lvl] = await res.json()
      } catch {}
    }))
    for (const id of localIds) {
      const m = id.match(/^(A1-A2|B1|B2|C1)-(\d+)$/)
      if (m && levelData[m[1]]?.[Number(m[2])]) {
        results.push({ id, ...levelData[m[1]][Number(m[2])] })
      }
    }
  }

  // Resolve Firestore word IDs
  const chunks = []
  for (let i = 0; i < firestoreIds.length; i += 10) {
    chunks.push(firestoreIds.slice(i, i + 10))
  }
  for (const chunk of chunks) {
    try {
      const promises = chunk.map(id => getDoc(doc(db, 'kelimeler', id)))
      const snaps = await Promise.all(promises)
      snaps.forEach(s => { if (s.exists()) results.push({ id: s.id, ...s.data() }) })
    } catch {}
  }

  return results
}

// ── User Progress (Firestore + localStorage fallback) ──
export function getLocalErrorWords(uid) {
  try {
    return JSON.parse(localStorage.getItem(`xenon_errors_${uid}`) || '[]')
  } catch {
    return []
  }
}

export async function getUserProgress(uid, dilId) {
  let local = {}
  try {
    local = JSON.parse(localStorage.getItem(`xenon_progress_${uid}_${dilId}`) || '{}')
  } catch {}
  try {
    const ref = doc(db, 'users', uid, 'ilerleme', dilId)
    const snap = await getDoc(ref)
    if (snap.exists()) return snap.data()
  } catch {}
  return local
}

export async function recordResult(uid, dilId, seviye, wordId, correct) {
  // 1. Always save to localStorage immediately
  try {
    const pKey = `xenon_progress_${uid}_${dilId}`
    const local = JSON.parse(localStorage.getItem(pKey) || '{}')
    const sData = local[seviye] || { dogru: 0, yanlis: 0, tamamlanan: [] }
    if (correct) {
      sData.dogru = (sData.dogru || 0) + 1
      if (!sData.tamamlanan.includes(wordId)) sData.tamamlanan.push(wordId)
    } else {
      sData.yanlis = (sData.yanlis || 0) + 1
    }
    local[seviye] = sData
    localStorage.setItem(pKey, JSON.stringify(local))

    const eKey = `xenon_errors_${uid}`
    const errs = JSON.parse(localStorage.getItem(eKey) || '[]')
    if (correct) {
      localStorage.setItem(eKey, JSON.stringify(errs.filter(id => id !== wordId)))
    } else if (!errs.includes(wordId)) {
      errs.push(wordId)
      localStorage.setItem(eKey, JSON.stringify(errs))
    }
  } catch {}

  // 2. Sync to Firestore
  try {
    const userRef = doc(db, 'users', uid)
    const progressRef = doc(db, 'users', uid, 'ilerleme', dilId)
    const snap = await getDoc(progressRef)
    const data = snap.exists() ? snap.data() : {}
    const seviyeData = data[seviye] || { dogru: 0, yanlis: 0, tamamlanan: [] }

    if (correct) {
      seviyeData.dogru = (seviyeData.dogru || 0) + 1
      if (!seviyeData.tamamlanan.includes(wordId)) seviyeData.tamamlanan.push(wordId)
      await updateDoc(userRef, { errorWords: arrayRemove(wordId) }).catch(() => {})
    } else {
      seviyeData.yanlis = (seviyeData.yanlis || 0) + 1
      await updateDoc(userRef, { errorWords: arrayUnion(wordId) }).catch(() => {})
    }

    await setDoc(progressRef, { [seviye]: seviyeData }, { merge: true })
  } catch {}
}

// ── Level unlock ───────────────────────────────────────
export async function unlockLevel(uid, dilId, seviye) {
  const userRef = doc(db, 'users', uid)
  const snap = await getDoc(userRef)
  if (!snap.exists()) return
  const data = snap.data()
  const current = data.unlockedLevels || {}
  const levels = current[dilId] || []
  if (!levels.includes(seviye)) {
    await updateDoc(userRef, {
      [`unlockedLevels.${dilId}`]: arrayUnion(seviye)
    })
  }
}

// ── Admin: batch add words ─────────────────────────────
export async function adminBatchAddWords(words) {
  const batch = writeBatch(db)
  words.forEach(word => {
    const ref = doc(collection(db, 'kelimeler'))
    batch.set(ref, {
      dilId: word.dilId,
      seviye: word.seviye,
      kelime: word.kelime,
      anlam: word.anlam,
      createdAt: serverTimestamp()
    })
  })
  await batch.commit()
}

// ── Fetch available languages from words ───────────────
export async function fetchLanguages() {
  // Fetch distinct dilId values via meta collection (or static list)
  const metaRef = doc(db, 'meta', 'diller')
  const snap = await getDoc(metaRef)
  if (snap.exists()) return snap.data().liste || []
  return [
    { id: 'ingilizce', label: 'İngilizce', flag: '🇬🇧', nativeName: 'English' },
    { id: 'rusca',     label: 'Rusça',     flag: '🇷🇺', nativeName: 'Русский' },
    { id: 'almanca',   label: 'Almanca',   flag: '🇩🇪', nativeName: 'Deutsch' }
  ]
}

