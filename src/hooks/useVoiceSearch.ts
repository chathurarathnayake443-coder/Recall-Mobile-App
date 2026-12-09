import { useCallback, useEffect, useRef, useState } from "react"
import {
  useAudioRecorder,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync
} from "expo-audio"
import { Friend } from "@/types/friend"
import { FriendQuery } from "@/types/query"
import { applyQuery } from "@/utils/friendQuery"
import { buildVocabulary, parseCommand, SearchInput } from "@/service/voiceSearch.service"

export type VoiceStatus = "idle" | "listening" | "thinking" | "done" | "error"

const MAX_SECONDS = 15 // stops by itself so a forgotten recording can't run on

export const useVoiceSearch = (friends: Friend[]) => {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY)
  const [status, setStatus] = useState<VoiceStatus>("idle")
  const [error, setError] = useState("")
  const [denied, setDenied] = useState(false)
  const [query, setQuery] = useState<FriendQuery | null>(null)
  const [results, setResults] = useState<Friend[]>([])

  const friendsRef = useRef(friends)
  friendsRef.current = friends
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const search = useCallback(async (input: SearchInput) => {
    setStatus("thinking")
    setError("")
    try {
      const current = friendsRef.current
      const q = await parseCommand(input, buildVocabulary(current))
      setQuery(q)
      setResults(q.unsupported ? [] : applyQuery(current, q))
      setStatus("done")
    } catch (err) {
      console.error("Voice search failed:", err)
      setError("Could not understand that. Check your internet and try again.")
      setStatus("error")
    }
  }, [])

  const stopListening = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current)
    try {
      await recorder.stop()
      await setAudioModeAsync({ allowsRecording: false })
    } catch (err) {
      console.error(err)
    }

    const uri = recorder.uri
    if (!uri) {
      setError("Nothing was recorded. Try again.")
      setStatus("error")
      return
    }
    await search({ audioUri: uri })
  }, [recorder, search])

  const startListening = useCallback(async () => {
    setDenied(false)
    const permission = await requestRecordingPermissionsAsync()
    if (!permission.granted) {
      setDenied(true)
      setError("Microphone access is needed for voice search.")
      setStatus("error")
      return
    }

    try {
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true })
      await recorder.prepareToRecordAsync()
      recorder.record()
      setError("")
      setStatus("listening")
      timer.current = setTimeout(() => {
        stopListening()
      }, MAX_SECONDS * 1000)
    } catch (err) {
      console.error(err)
      setError("Could not start the microphone.")
      setStatus("error")
    }
  }, [recorder, stopListening])

  const toggleListening = useCallback(() => {
    if (status === "listening") stopListening()
    else if (status !== "thinking") startListening()
  }, [status, startListening, stopListening])

  const searchText = useCallback((text: string) => search({ text }), [search])

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  return { status, error, denied, query, results, toggleListening, searchText }
}