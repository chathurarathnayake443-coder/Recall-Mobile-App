import { useEffect, useRef } from "react"
import * as Notifications from "expo-notifications"
import { useRouter } from "expo-router"
import { useAuth } from "@/hooks/useAuth"
import { useFriends } from "@/hooks/useFriends"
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

  const friendsRef = useRef(friends)
  friendsRef.current = friends

  useEffect(() => {
    ensureNotificationPermission().catch(console.error)
  }, [])

  useEffect(() => {
    if (!user || loading) return
    syncBirthdaySchedules(friends).catch(console.error)
    recordDueBirthdays(user.uid, friends).catch(console.error)
  }, [user, loading, friends])

  useEffect(() => {
    if (!user) return
    const sub = Notifications.addNotificationReceivedListener(() => {
      recordDueBirthdays(user.uid, friendsRef.current).catch(console.error)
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