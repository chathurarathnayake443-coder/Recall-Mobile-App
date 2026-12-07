import * as Notifications from "expo-notifications"
import { Platform } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { doc, setDoc, updateDoc, writeBatch } from "firebase/firestore"
import { db } from "./firebase"
import { Friend } from "@/types/friend"
import { AppNotification } from "@/types/notification"

const CHANNEL_ID = "birthdays"
const scheduleId = (friendId: string) => `birthday-${friendId}`

export type ReminderTime = { hour: number; minute: number }

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
})

const birthdayContent = (name: string) => ({
  title: `🎂 ${name}'s birthday`,
  body: `Today is ${name}'s birthday. Send them a message!`
})

export const ensureNotificationPermission = async () => {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Birthdays",
      importance: Notifications.AndroidImportance.HIGH
    })
  }
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return true
  const asked = await Notifications.requestPermissionsAsync()
  return asked.granted
}

const scheduleBirthday = async (friend: Friend, time: ReminderTime) => {
  await Notifications.cancelScheduledNotificationAsync(scheduleId(friend.id)).catch(
    () => {}
  )
  if (!friend.birthday) return

  const [, month, day] = friend.birthday.split("-").map(Number)
  await Notifications.scheduleNotificationAsync({
    identifier: scheduleId(friend.id),
    content: {
      ...birthdayContent(friend.name),
      data: { type: "birthday", friendId: friend.id }
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.YEARLY,
      month: month - 1, 
      day,
      hour: time.hour,
      minute: time.minute,
      channelId: CHANNEL_ID
    }
  })
}

export const syncBirthdaySchedules = async (
  friends: Friend[],
  enabled: boolean,
  time: ReminderTime
) => {
  const withBirthday = enabled ? friends.filter((f) => f.birthday) : []
  const wanted = new Set(withBirthday.map((f) => scheduleId(f.id)))

  const scheduled = await Notifications.getAllScheduledNotificationsAsync()
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith("birthday-") && !wanted.has(n.identifier))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  )

  await Promise.all(withBirthday.map((f) => scheduleBirthday(f, time)))
}

export const clearBirthdaySchedules = async () => {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync()
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith("birthday-"))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  )
}

const latestOccurrence = (birthday: string, time: ReminderTime) => {
  const now = new Date()
  const [, month, day] = birthday.split("-").map(Number)
  let when = new Date(now.getFullYear(), month - 1, day, time.hour, time.minute)
  if (when > now) {
    when = new Date(now.getFullYear() - 1, month - 1, day, time.hour, time.minute)
  }
  return when
}

export const recordDueBirthdays = async (
  uid: string,
  friends: Friend[],
  enabled: boolean,
  time: ReminderTime
) => {
  const key = `birthday-last-sync-${uid}`
  const now = Date.now()
  const stored = await AsyncStorage.getItem(key)
  const lastSync = stored ? Number(stored) : now 

  if (enabled) {
    for (const friend of friends) {
      if (!friend.birthday) continue
      const due = latestOccurrence(friend.birthday, time).getTime()
      if (due <= lastSync || due <= (friend.createdAt ?? 0)) continue

      const id = `${friend.id}_${new Date(due).getFullYear()}`
      const { title, body } = birthdayContent(friend.name)
      await setDoc(
        doc(db, "users", uid, "notifications", id),
        { friendId: friend.id, friendName: friend.name, title, body, createdAt: due },
        { merge: true } 
      )
    }
  }

  await AsyncStorage.setItem(key, String(now))
}

export const markNotificationRead = (uid: string, id: string) =>
  updateDoc(doc(db, "users", uid, "notifications", id), { read: true })

export const markAllRead = async (uid: string, items: AppNotification[]) => {
  const batch = writeBatch(db)
  items
    .filter((n) => !n.read)
    .forEach((n) =>
      batch.update(doc(db, "users", uid, "notifications", n.id), { read: true })
    )
  await batch.commit()
}

export const clearNotifications = async (uid: string, items: AppNotification[]) => {
  const batch = writeBatch(db)
  items.forEach((n) => batch.delete(doc(db, "users", uid, "notifications", n.id)))
  await batch.commit()
}