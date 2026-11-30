import { initializeApp } from "firebase/app"
// @ts-ignore
import { initializeAuth, getReactNativePersistence } from "firebase/auth"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyBkJMYiHzamQ5IFXq4hSI9HfU0FF0_0D70",
  authDomain: "recall-mobile-app.firebaseapp.com",
  projectId: "recall-mobile-app",
  storageBucket: "recall-mobile-app.firebasestorage.app",
  messagingSenderId: "348686243252",
  appId: "1:348686243252:web:229a6470566a7aef5d4ee1"
}

const app = initializeApp(firebaseConfig)

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
})

export const db = getFirestore(app)