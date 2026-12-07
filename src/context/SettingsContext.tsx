import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  ReactNode
} from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"

export type SortOrder = "oldest" | "newest" | "name"

export type Settings = {
  remindersEnabled: boolean
  reminderHour: number
  reminderMinute: number
  sortOrder: SortOrder
  hidePhone: boolean
}

const DEFAULT_SETTINGS: Settings = {
  remindersEnabled: true,
  reminderHour: 9,
  reminderMinute: 0,
  sortOrder: "oldest",
  hidePhone: false
}

const KEY = "recall-settings"

type SettingsContextType = {
  settings: Settings
  loaded: boolean
  update: (patch: Partial<Settings>) => void
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [loaded, setLoaded] = useState(false)
  const current = useRef(settings)

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const saved = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
          current.current = saved
          setSettings(saved)
        }
      })
      .catch(console.error)
      .finally(() => setLoaded(true))
  }, [])

  const update = useCallback((patch: Partial<Settings>) => {
    const next = { ...current.current, ...patch }
    current.current = next
    setSettings(next)
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(console.error)
  }, [])

  const value = useMemo(() => ({ settings, loaded, update }), [settings, loaded, update])

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export const useSettings = () => {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider")
  return ctx
}