import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from "firebase/auth"
import { auth } from "./firebase"

export const register = async (email: string, password: string) => {
  const userCred = await createUserWithEmailAndPassword(auth, email, password)

  return userCred.user
}

export const login = async (email: string, password: string) => {
  const userCred = await signInWithEmailAndPassword(auth, email, password)
  return userCred.user
}

export const logout = async () => {
  await signOut(auth)
}

export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email)
