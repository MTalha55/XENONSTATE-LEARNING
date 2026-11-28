import React, { createContext, useContext, useEffect, useState } from 'react'
import { auth, db } from '../firebase'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  signOut,
  onAuthStateChanged
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'

// Admin UID — set this after Firebase project is created
export const ADMIN_UID = '54tOqUI1zPZXrQGfJ6v1GcAJoZ52'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isGuest, setIsGuest] = useState(false)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          setUser(firebaseUser)
          setIsGuest(false)
          const ref = doc(db, 'users', firebaseUser.uid)
          const snap = await getDoc(ref)
          if (!snap.exists()) {
            const newProfile = {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Kullanıcı',
              email: firebaseUser.email,
              photoURL: firebaseUser.photoURL || null,
              createdAt: serverTimestamp(),
              unlockedLevels: { ingilizce: ['A1-A2', 'B1'], rusca: ['A1-A2', 'B1'], almanca: ['A1-A2', 'B1'] },
              errorWords: []
            }
            await setDoc(ref, newProfile)
            setProfile(newProfile)
          } else {
            setProfile(snap.data())
          }
        } else {
          setUser(null)
          setProfile(null)
          setIsGuest(false)
        }
      } catch (err) {
        console.error('Auth state error:', err)
      } finally {
        setLoading(false)
      }
    })
    return unsub
  }, [])

  const loginWithEmail = async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    if (!cred.user.emailVerified) {
      await signOut(auth)
      const err = new Error('Email not verified')
      err.code = 'auth/email-not-verified'
      throw err
    }
    return cred
  }

  const resetPassword = (email) =>
    sendPasswordResetEmail(auth, email)

  const registerWithEmail = async (name, email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() })
    }
    await sendEmailVerification(cred.user)
    await signOut(auth)
    return cred
  }

  const loginAsGuest = () => {
    setUser({ uid: 'guest', isAnonymous: true })
    setProfile(null)
    setIsGuest(true)
  }

  const logout = async () => {
    setProfile(null)
    setIsGuest(false)
    if (user && !user.isAnonymous) {
      await signOut(auth)
    } else {
      setUser(null)
    }
  }

  const refreshProfile = async () => {
    if (!user || user.isAnonymous) return
    const ref = doc(db, 'users', user.uid)
    const snap = await getDoc(ref)
    if (snap.exists()) setProfile(snap.data())
  }

  const isAdmin = user && !user.isAnonymous && user.uid === ADMIN_UID

  return (
    <AuthContext.Provider value={{
      user, profile, loading, isGuest, isAdmin,
      loginWithEmail, registerWithEmail, resetPassword, loginAsGuest, logout, refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
