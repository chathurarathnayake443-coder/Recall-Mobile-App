import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
  Linking
} from "react-native"
import { useState, type ComponentProps, type ReactNode } from "react"
import { useRouter } from "expo-router"
import * as Clipboard from "expo-clipboard"
import Constants from "expo-constants"
import DateTimePicker, {
  DateTimePickerAndroid
} from "@react-native-community/datetimepicker"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useAuth } from "@/hooks/useAuth"
import { useSettings, SortOrder } from "@/context/SettingsContext"
import { logout, resetPassword } from "@/service/auth.service"
import {
  ensureNotificationPermission,
  clearBirthdaySchedules
} from "@/service/notification.service"

type IconName = ComponentProps<typeof MaterialIcons>["name"]

const formatTime = (hour: number, minute: number) => {
  const d = new Date()
  d.setHours(hour, minute, 0, 0)
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
}

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "oldest", label: "Oldest" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "A–Z" }
]

const SettingsScreen = () => {
  const router = useRouter()
  const { user } = useAuth()
  const { settings, update } = useSettings()
  const [showIosTime, setShowIosTime] = useState(false)

  const email = user?.email ?? ""
  const initial = email.charAt(0).toUpperCase() || "?"
  const memberSince = user?.metadata.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
      })
    : "—"

  const timeValue = () => {
    const d = new Date()
    d.setHours(settings.reminderHour, settings.reminderMinute, 0, 0)
    return d
  }

  const copyId = async () => {
    if (!user) return
    await Clipboard.setStringAsync(user.uid)
    Alert.alert("Copied", "Your profile ID is on the clipboard.")
  }

  const toggleReminders = async (value: boolean) => {
    if (value) {
      const granted = await ensureNotificationPermission()
      if (!granted) {
        Alert.alert(
          "Notifications are off",
          "Allow notifications for this app in your phone settings to get birthday reminders.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() }
          ]
        )
        return
      }
    }
    update({ remindersEnabled: value })
  }

  const openTimePicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: timeValue(),
        mode: "time",
        is24Hour: false,
        onChange: (event, date) => {
          if (event.type === "set" && date) {
            update({ reminderHour: date.getHours(), reminderMinute: date.getMinutes() })
          }
        }
      })
    } else {
      setShowIosTime(true)
    }
  }

  const handleResetPassword = async () => {
    if (!email) return
    try {
      await resetPassword(email)
      Alert.alert("Email sent", `Check ${email} for a link to set a new password.`)
    } catch (err) {
      console.error(err)
      Alert.alert("Error", "Could not send the email. Try again later.")
    }
  }

  const handleLogout = () => {
    Alert.alert("Log out", "Do you want to log out of Recall?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          try {
            await clearBirthdaySchedules()
            router.replace("/login") 
            await logout()
          } catch (err) {
            console.error(err)
            Alert.alert("Error", "Could not log out. Try again.")
          }
        }
      }
    ])
  }

  return (
    <ScrollView
      className="flex-1 bg-black"
      contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      <Text className="mb-5 text-3xl font-bold text-[#99FF00]">Settings</Text>

      <View className="mb-6 rounded-3xl border border-neutral-800 bg-neutral-900 p-5">
        <View className="flex-row items-center">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-gray-700">
            <Text className="text-2xl font-bold text-white">{initial}</Text>
          </View>
          <View className="ml-4 flex-1">
            <Text className="text-lg font-semibold text-white" numberOfLines={1}>
              {email}
            </Text>
            <Text className="mt-0.5 text-sm text-gray-500">Member since {memberSince}</Text>
          </View>
        </View>

        <View className="mt-4 flex-row items-center rounded-2xl bg-black/40 px-4 py-3">
          <View className="flex-1">
            <Text className="text-xs uppercase text-gray-500">Profile ID</Text>
            <Text selectable className="mt-0.5 text-sm text-gray-300">
              {user?.uid ?? "—"}
            </Text>
          </View>
          <TouchableOpacity onPress={copyId} hitSlop={10} className="ml-3">
            <MaterialIcons name="content-copy" size={20} color="#99FF00" />
          </TouchableOpacity>
        </View>
      </View>

      <Section title="Birthday reminders">
        <Row
          icon="notifications-active"
          title="Remind me on birthdays"
          right={
            <Switch
              value={settings.remindersEnabled}
              onValueChange={toggleReminders}
              trackColor={{ false: "#374151", true: "#99FF00" }}
              thumbColor="#fff"
            />
          }
        />
        {settings.remindersEnabled ? (
          <>
            <Row
              icon="schedule"
              title="Reminder time"
              onPress={openTimePicker}
              right={
                <Text className="text-base text-[#99FF00]">
                  {formatTime(settings.reminderHour, settings.reminderMinute)}
                </Text>
              }
            />
            {Platform.OS === "ios" && showIosTime ? (
              <View className="rounded-2xl bg-black/40 p-2">
                <DateTimePicker
                  value={timeValue()}
                  mode="time"
                  display="spinner"
                  themeVariant="dark"
                  onChange={(_, date) => {
                    if (date) {
                      update({ reminderHour: date.getHours(), reminderMinute: date.getMinutes() })
                    }
                  }}
                />
                <TouchableOpacity onPress={() => setShowIosTime(false)} className="items-center py-2">
                  <Text className="font-semibold text-[#99FF00]">Done</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </>
        ) : null}
      </Section>

      <Section title="Friends list">
        <View className="px-4 py-3">
          <Text className="mb-3 text-base text-white">Sort friends by</Text>
          <View className="flex-row">
            {SORT_OPTIONS.map((opt) => {
              const active = settings.sortOrder === opt.value
              return (
                <TouchableOpacity
                  key={opt.value}
                  onPress={() => update({ sortOrder: opt.value })}
                  className="mr-2"
                >
                  <View
                    className={`rounded-full px-4 py-2 ${
                      active ? "bg-[#99FF00]" : "bg-gray-700/60"
                    }`}
                  >
                    <Text className={`text-sm font-medium ${active ? "text-black" : "text-gray-300"}`}>
                      {opt.label}
                    </Text>
                  </View>
                </TouchableOpacity>
              )
            })}
          </View>
        </View>
        <Row
          icon="visibility-off"
          title="Hide phone numbers"
          subtitle="Shows only the last 2 digits on a friend's page"
          right={
            <Switch
              value={settings.hidePhone}
              onValueChange={(v) => update({ hidePhone: v })}
              trackColor={{ false: "#374151", true: "#99FF00" }}
              thumbColor="#fff"
            />
          }
        />
      </Section>

      <Section title="Account">
        <Row icon="lock-reset" title="Reset password" subtitle="We'll email you a reset link" onPress={handleResetPassword} />
        <Row icon="logout" title="Log out" danger onPress={handleLogout} />
      </Section>

      <Section title="About">
        <Row
          icon="info-outline"
          title="Version"
          right={
            <Text className="text-base text-gray-400">
              {Constants.expoConfig?.version ?? "1.0.0"}
            </Text>
          }
        />
        <Row
          icon="shield"
          title="Privacy"
          subtitle="Your friends are stored in your own private space and only you can read them."
        />
      </Section>
    </ScrollView>
  )
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <View className="mb-6">
    <Text className="mb-2 ml-1 text-xs font-bold uppercase text-gray-500">{title}</Text>
    <View className="overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900">
      {children}
    </View>
  </View>
)

type RowProps = {
  icon: IconName
  title: string
  subtitle?: string
  right?: ReactNode
  onPress?: () => void
  danger?: boolean
}

const Row = ({ icon, title, subtitle, right, onPress, danger }: RowProps) => (
  <TouchableOpacity activeOpacity={onPress ? 0.7 : 1} onPress={onPress} disabled={!onPress}>
    <View className="flex-row items-center px-4 py-4">
      <MaterialIcons name={icon} size={22} color={danger ? "#f87171" : "#99FF00"} />
      <View className="ml-3 flex-1">
        <Text className={`text-base ${danger ? "text-red-400" : "text-white"}`}>{title}</Text>
        {subtitle ? <Text className="mt-0.5 text-xs text-gray-500">{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  </TouchableOpacity>
)

export default SettingsScreen