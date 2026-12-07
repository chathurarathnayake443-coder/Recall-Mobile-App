import { useEffect, useMemo, useRef } from "react"
import * as Notifications from "expo-notifications"
import { useRouter } from "expo-router"
import { useAuth } from "@/hooks/useAuth"
import { useFriends } from "@/hooks/useFriends"
import { useSettings } from "@/context/SettingsContext"
import {
  ensureNotificationPermission,
  syncBirthdaySchedules,
  recordDueBirthdays
} from "@/service/notification.service"

let handledResponse: string | null = null

export const useBirthdayNotifications = () => {
  const router = useRouter()
  const { user } = useAuth()
  const { friends, loading } = useFriends()
  const { settings, loaded } = useSettings()
  const { remindersEnabled, reminderHour, reminderMinute } = settings

  const time = useMemo(
    () => ({ hour: reminderHour, minute: reminderMinute }),
    [reminderHour, reminderMinute]
  )

  const latest = useRef({ friends, remindersEnabled, time })
  latest.current = { friends, remindersEnabled, time }

  useEffect(() => {
    ensureNotificationPermission().catch(console.error)
  }, [])

  useEffect(() => {
    if (!user || loading || !loaded) return
    syncBirthdaySchedules(friends, remindersEnabled, time).catch(console.error)
    recordDueBirthdays(user.uid, friends, remindersEnabled, time).catch(console.error)
  }, [user, loading, loaded, friends, remindersEnabled, time])

  useEffect(() => {
    if (!user) return
    const sub = Notifications.addNotificationReceivedListener(() => {
      const { friends, remindersEnabled, time } = latest.current
      recordDueBirthdays(user.uid, friends, remindersEnabled, time).catch(console.error)
    })
    return () => sub.remove()
  }, [user])

  const response = Notifications.useLastNotificationResponse()
  useEffect(() => {
    if (!response) return
    const key = `${response.notification.request.identifier}-${response.notification.date}`
    if (handledResponse === key) return
    handledResponse = key

    const friendId = response.notification.request.content.data?.friendId
    if (typeof friendId === "string") {
      router.push({ pathname: "/friend/[id]", params: { id: friendId } })
    }
  }, [response])
}