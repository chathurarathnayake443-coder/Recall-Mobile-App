import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from "react-native"
import { useRouter } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useAuth } from "@/hooks/useAuth"
import { useNotifications } from "@/hooks/useNotifications"
import {
  markNotificationRead,
  markAllRead,
  clearNotifications
} from "@/service/notification.service"
import { AppNotification } from "@/types/notification"

const formatWhen = (ms: number) =>
  new Date(ms).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  })

const NotificationsScreen = () => {
  const router = useRouter()
  const { user } = useAuth()
  const { items, loading, unread } = useNotifications()

  const open = (n: AppNotification) => {
    if (user && !n.read) markNotificationRead(user.uid, n.id).catch(console.error)
    router.push({ pathname: "/friend/[id]", params: { id: n.friendId } })
  }

  const confirmClear = () => {
    if (!user || items.length === 0) return
    Alert.alert("Clear all", "Remove every notification from this list?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => clearNotifications(user.uid, items).catch(console.error)
      }
    ])
  }

  return (
    <View className="flex-1 bg-black px-5 pt-4">
      <View className="mb-5 flex-row items-center justify-between">
        <Text className="text-3xl font-bold text-[#99FF00]">Notifications</Text>
        <View className="flex-row items-center">
          {unread > 0 ? (
            <TouchableOpacity
              onPress={() => user && markAllRead(user.uid, items).catch(console.error)}
              className="mr-4"
              hitSlop={10}
            >
              <Text className="text-sm text-gray-400">Mark all read</Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity onPress={confirmClear} hitSlop={10}>
            <MaterialIcons name="delete-sweep" size={24} color="#9ca3af" />
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#99FF00" />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(n) => n.id}
          contentContainerStyle={{ paddingBottom: 96, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity activeOpacity={0.8} onPress={() => open(item)}>
              <View
                className={`mb-3 flex-row items-center rounded-2xl border p-4 ${
                  item.read
                    ? "border-neutral-800 bg-neutral-900"
                    : "border-[#99FF00]/40 bg-neutral-900"
                }`}
              >
                <View className="h-11 w-11 items-center justify-center rounded-full bg-gray-700/60">
                  <MaterialIcons name="cake" size={22} color="#99FF00" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="text-base font-semibold text-white">{item.title}</Text>
                  <Text className="mt-0.5 text-sm text-gray-400">{item.body}</Text>
                  <Text className="mt-1 text-xs text-gray-600">{formatWhen(item.createdAt)}</Text>
                </View>
                {!item.read ? (
                  <View className="h-2.5 w-2.5 rounded-full bg-[#99FF00]" />
                ) : null}
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center">
              <MaterialIcons name="notifications-none" size={64} color="#4b5563" />
              <Text className="mt-4 text-lg font-semibold text-white">No notifications yet</Text>
              <Text className="mt-1 px-8 text-center text-gray-500">
                Birthday reminders for your friends will show up here.
              </Text>
            </View>
          }
        />
      )}
    </View>
  )
}

export default NotificationsScreen