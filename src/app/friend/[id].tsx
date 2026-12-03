console.log("DETAIL MOUNT")
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Linking
} from "react-native"
import { useEffect, useState, type ComponentProps } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { doc, onSnapshot } from "firebase/firestore"
import { Image } from "expo-image"
import DateTimePicker, {
  DateTimePickerAndroid
} from "@react-native-community/datetimepicker"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { db } from "@/service/firebase"
import { updateFriend, deleteFriend } from "@/service/friend.service"
import { pickFriendPhoto, PhotoSource } from "@/service/photo.service"
import { toDateString, fromDateString, formatBirthday } from "@/utils/date"
import { useAuth } from "@/hooks/useAuth"
import { Friend } from "@/types/friend"

const FriendDetailScreen = () => {
  const router = useRouter()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { user } = useAuth()

  const [friend, setFriend] = useState<Friend | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [photo, setPhoto] = useState("")
  const [birthday, setBirthday] = useState("")
  const [showIosPicker, setShowIosPicker] = useState(false)

  const [form, setForm] = useState({
    name: "",
    nickname: "",
    phone: "",
    metPlace: "",
    tags: "",
    remarks: ""
  })

  console.log("DETAIL RENDER", { id, uid: user?.uid, loading, found: !!friend })

  // Live data for this one friend
  useEffect(() => {
    if (!user || !id) return

    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid, "friends", id),
      (snap) => {
        setFriend(snap.exists() ? ({ id: snap.id, ...snap.data() } as Friend) : null)
        setLoading(false)
      },
      (err) => {
        console.error(err)
        setLoading(false)
      }
    )
    return unsubscribe
  }, [user, id])

  const startEditing = () => {
    if (!friend) return
    setForm({
      name: friend.name ?? "",
      nickname: friend.nickname ?? "",
      phone: friend.phone ?? "",
      metPlace: friend.metPlace ?? "",
      tags: (friend.tags ?? []).join(", "),
      remarks: friend.remarks ?? ""
    })
    setPhoto(friend.photoUrl ?? "")
    setBirthday(friend.birthday ?? "")
    setShowIosPicker(false)
    setError("")
    setEditing(true)
  }

  const choosePhoto = async (source: PhotoSource) => {
    try {
      const { uri, denied } = await pickFriendPhoto(source)
      if (denied) {
        Alert.alert(
          "Permission needed",
          "Allow camera access to take a photo.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Open Settings", onPress: () => Linking.openSettings() }
          ]
        )
        return
      }
      if (uri) setPhoto(uri)
    } catch (err) {
      console.error(err)
      Alert.alert("Error", "Could not load that photo. Try another one.")
    }
  }

  const openBirthdayPicker = () => {
    const current = birthday ? fromDateString(birthday) : new Date(2000, 0, 1)

    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        value: current,
        mode: "date",
        maximumDate: new Date(),
        onChange: (event, date) => {
          if (event.type === "set" && date) setBirthday(toDateString(date))
        }
      })
    } else {
      setShowIosPicker(true)
    }
  }

  const handleSave = async () => {
    if (!user || !friend) return
    if (!form.name.trim()) {
      setError("Name is required.")
      return
    }

    try {
      setSaving(true)
      setError("")
      await updateFriend(user.uid, friend.id, {
        name: form.name.trim(),
        nickname: form.nickname.trim(),
        phone: form.phone.trim(),
        birthday,
        metPlace: form.metPlace.trim(),
        remarks: form.remarks.trim(),
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        photoUrl: photo
      })
      setEditing(false)
    } catch (err) {
      console.error(err)
      setError("Could not save the changes. Try again.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = () => {
    if (!user || !friend) return
    Alert.alert(
      "Delete friend",
      `Remove ${friend.name} from your friends? This can't be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteFriend(user.uid, friend.id)
              router.back()
            } catch (err) {
              console.error(err)
              Alert.alert("Error", "Could not delete this friend.")
            }
          }
        }
      ]
    )
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator color="#99FF00" />
      </View>
    )
  }

  if (!friend) {
    return (
      <View className="flex-1 items-center justify-center bg-black px-6">
        <Text className="text-lg text-white">Friend not found.</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4">
          <Text className="text-[#99FF00]">Go back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const initial = friend.name.trim().charAt(0).toUpperCase() || "?"
  const shownPhoto = editing ? photo : friend.photoUrl

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-black"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Top bar */}
      <View className="flex-row items-center justify-between px-4 pb-2 pt-3">
        <TouchableOpacity
          onPress={() => (editing ? setEditing(false) : router.back())}
          hitSlop={12}
        >
          <MaterialIcons
            name={editing ? "close" : "arrow-back"}
            size={26}
            color="#fff"
          />
        </TouchableOpacity>

        {editing ? (
          <TouchableOpacity onPress={handleSave} disabled={saving} hitSlop={12}>
            {saving ? (
              <ActivityIndicator color="#99FF00" />
            ) : (
              <Text className="text-base font-semibold text-[#99FF00]">Save</Text>
            )}
          </TouchableOpacity>
        ) : (
          <View className="flex-row">
            <TouchableOpacity onPress={startEditing} hitSlop={12} className="mr-5">
              <MaterialIcons name="edit" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDelete} hitSlop={12}>
              <MaterialIcons name="delete-outline" size={26} color="#f87171" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Photo */}
        <View className="mb-4 h-64 w-full overflow-hidden rounded-3xl bg-gray-700">
          {shownPhoto ? (
            <Image
              source={{ uri: shownPhoto }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-7xl font-bold text-white">{initial}</Text>
            </View>
          )}
        </View>

        {editing ? (
          <>
            {/* Change photo */}
            <View className="mb-6 flex-row justify-center">
              <TouchableOpacity onPress={() => choosePhoto("camera")} className="mr-3">
                <View className="flex-row items-center rounded-full bg-gray-700/60 px-4 py-2">
                  <MaterialIcons name="photo-camera" size={18} color="#fff" />
                  <Text className="ml-2 text-sm text-white">Camera</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => choosePhoto("gallery")} className="mr-3">
                <View className="flex-row items-center rounded-full bg-gray-700/60 px-4 py-2">
                  <MaterialIcons name="photo-library" size={18} color="#fff" />
                  <Text className="ml-2 text-sm text-white">Gallery</Text>
                </View>
              </TouchableOpacity>
              {photo ? (
                <TouchableOpacity onPress={() => setPhoto("")}>
                  <View className="flex-row items-center rounded-full bg-red-950 px-4 py-2">
                    <MaterialIcons name="delete-outline" size={18} color="#fca5a5" />
                    <Text className="ml-1 text-sm text-red-300">Remove</Text>
                  </View>
                </TouchableOpacity>
              ) : null}
            </View>

            <Field label="Name *" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Field label="Nickname" value={form.nickname} onChange={(v) => setForm({ ...form, nickname: v })} />
            <Field label="Phone" keyboardType="phone-pad" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />

            {/* Birthday */}
            <View className="mb-4">
              <Text className="mb-1.5 text-base font-bold text-gray-500">Birthday</Text>
              <TouchableOpacity onPress={openBirthdayPicker} activeOpacity={0.8}>
                <View className="flex-row items-center justify-between rounded-3xl bg-gray-600/30 px-4 py-4">
                  <Text className={`text-base ${birthday ? "text-white" : "text-gray-500"}`}>
                    {birthday ? formatBirthday(birthday) : "Select a date"}
                  </Text>
                  <MaterialIcons name="cake" size={20} color="#9ca3af" />
                </View>
              </TouchableOpacity>

              {birthday ? (
                <TouchableOpacity onPress={() => setBirthday("")} className="mt-2 self-start">
                  <Text className="text-sm text-red-400">Clear birthday</Text>
                </TouchableOpacity>
              ) : null}

              {Platform.OS === "ios" && showIosPicker ? (
                <View className="mt-2 rounded-3xl bg-neutral-900 p-2">
                  <DateTimePicker
                    value={birthday ? fromDateString(birthday) : new Date(2000, 0, 1)}
                    mode="date"
                    display="spinner"
                    themeVariant="dark"
                    maximumDate={new Date()}
                    onChange={(_, date) => {
                      if (date) setBirthday(toDateString(date))
                    }}
                  />
                  <TouchableOpacity onPress={() => setShowIosPicker(false)} className="items-center py-2">
                    <Text className="font-semibold text-[#99FF00]">Done</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>

            <Field label="Where we met" value={form.metPlace} onChange={(v) => setForm({ ...form, metPlace: v })} />
            <Field label="Tags (comma separated)" value={form.tags} onChange={(v) => setForm({ ...form, tags: v })} />
            <Field label="Remarks" multiline value={form.remarks} onChange={(v) => setForm({ ...form, remarks: v })} />

            {error ? (
              <View className="mt-1 rounded-xl border border-red-800 bg-red-950 px-4 py-3">
                <Text className="text-sm text-red-300">{error}</Text>
              </View>
            ) : null}
          </>
        ) : (
          <>
            <Text className="text-3xl font-bold text-white">{friend.name}</Text>
            {friend.nickname ? (
              <Text className="mt-1 text-base text-gray-400">“{friend.nickname}”</Text>
            ) : null}

            <View className="mt-6">
              {friend.phone ? (
                <InfoRow
                  icon="phone"
                  label="Phone"
                  value={friend.phone}
                  onPress={() => Linking.openURL(`tel:${friend.phone}`)}
                />
              ) : null}
              <InfoRow
                icon="cake"
                label="Birthday"
                value={friend.birthday ? formatBirthday(friend.birthday) : "Not added"}
              />
              <InfoRow icon="place" label="Where we met" value={friend.metPlace || "Not added"} />
              <InfoRow icon="notes" label="Remarks" value={friend.remarks || "No remarks yet"} />
            </View>

            {friend.tags && friend.tags.length > 0 ? (
              <View className="mt-2 flex-row flex-wrap">
                {friend.tags.map((tag) => (
                  <View key={tag} className="mb-2 mr-2 rounded-full bg-gray-700/60 px-3 py-1">
                    <Text className="text-sm text-gray-300">{tag}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

type FieldProps = {
  label: string
  value: string
  onChange: (v: string) => void
  multiline?: boolean
  keyboardType?: "default" | "phone-pad"
}

const Field = ({ label, value, onChange, multiline, keyboardType }: FieldProps) => (
  <View className="mb-4">
    <Text className="mb-1.5 text-base font-bold text-gray-500">{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChange}
      multiline={multiline}
      keyboardType={keyboardType}
      placeholderTextColor="gray"
      textAlignVertical={multiline ? "top" : "center"}
      className={`rounded-3xl bg-gray-600/30 px-4 text-base text-white ${
        multiline ? "min-h-[100px] py-3" : "py-4"
      }`}
    />
  </View>
)

type InfoRowProps = {
  icon: ComponentProps<typeof MaterialIcons>["name"]
  label: string
  value: string
  onPress?: () => void
}

const InfoRow = ({ icon, label, value, onPress }: InfoRowProps) => (
  <TouchableOpacity activeOpacity={onPress ? 0.7 : 1} onPress={onPress}>
    <View className="mb-4 flex-row items-start rounded-2xl bg-neutral-900 p-4">
      <MaterialIcons name={icon} size={22} color="#99FF00" />
      <View className="ml-3 flex-1">
        <Text className="text-xs uppercase text-gray-500">{label}</Text>
        <Text className="mt-0.5 text-base text-white">{value}</Text>
      </View>
    </View>
  </TouchableOpacity>
)

export default FriendDetailScreen