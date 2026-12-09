import { initializeApp } from "firebase/app"
// @ts-ignore
import { initializeAuth, getReactNativePersistence } from "firebase/auth"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { getFirestore } from "firebase/firestore"
import { initializeAppCheck, CustomProvider } from "firebase/app-check"
import { getAI, getGenerativeModel, AgentPlatformBackend } from "firebase/ai"

const firebaseConfig = {
  apiKey: "AIzaSyBkJMYiHzamQ5IFXq4hSI9HfU0FF0_0D70",
  authDomain: "recall-mobile-app.firebaseapp.com",
  projectId: "recall-mobile-app",
  storageBucket: "recall-mobile-app.firebasestorage.app",
  messagingSenderId: "348686243252",
  appId: "1:348686243252:web:229a6470566a7aef5d4ee1"
}

const APP_CHECK_DEBUG_TOKEN = process.env.EXPO_PUBLIC_APPCHECK_DEBUG_TOKEN ?? ""

const app = initializeApp(firebaseConfig)

const debugProvider = new CustomProvider({
  getToken: async () => {
    const res = await fetch(
      `https://firebaseappcheck.googleapis.com/v1/projects/${firebaseConfig.projectId}/apps/${firebaseConfig.appId}:exchangeDebugToken`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": firebaseConfig.apiKey,
        },
        body: JSON.stringify({ debugToken: APP_CHECK_DEBUG_TOKEN }),
      }
    )
    if (!res.ok) {
      throw new Error(`App Check debug exchange failed: ${res.status} ${await res.text()}`)
    }
    const data = await res.json() 
    const ttlMs = parseInt(String(data.ttl).replace("s", ""), 10) * 1000
    return { token: data.token, expireTimeMillis: Date.now() + ttlMs }
  },
})

if (__DEV__) {
  initializeAppCheck(app, {
    provider: debugProvider,
    isTokenAutoRefreshEnabled: true,
  })
}

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
})

export const db = getFirestore(app)

const ai = getAI(app, { backend: new AgentPlatformBackend() })
export const model = getGenerativeModel(ai, { model: "gemini-3.5-flash-lite" },
  { timeout: 120000 })