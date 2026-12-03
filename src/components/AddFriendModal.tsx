import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, KeyboardAvoidingView, Platform, ActivityIndicator, Alert} from "react-native"
import { useState } from "react"
import { Image } from "expo-image"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { useAuth } from "@/hooks/useAuth"
import { addFriend } from "@/service/friend.service"
import { pickFriendPhoto, PhotoSource } from "@/service/photo.service"
import DateTimePicker, {DateTimePickerAndroid} from "@react-native-community/datetimepicker"
import { toDateString, fromDateString, formatBirthday } from "@/utils/date"

type Props = {
  visible: boolean
  onClose: () => void
}

const empty = { name: "", nickname: "", phone: "", metPlace: "", tags: "", remarks: "" }

const AddFriendModal = ({ visible, onClose }: Props) => {
  const { user } = useAuth()
  const [form, setForm] = useState(empty)
  const [photo, setPhoto] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [birthday, setBirthday] = useState("")
  const [showIosPicker, setShowIosPicker] = useState(false)

    const reset = () => {
    setForm(empty)
    setPhoto("")
    setBirthday("")
    setShowIosPicker(false)
    setError("")
    }

  const close = () => {
    reset()
    onClose()
  }

  const choosePhoto = async (source: PhotoSource) => {
    try {
      const { uri, denied } = await pickFriendPhoto(source)
      if (denied) {
        Alert.alert(
          "Permission needed",
          source === "camera"
            ? "Allow camera access in your phone settings to take a photo."
            : "Allow photo access in your phone settings to choose a picture."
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
    if (!user) return
    if (!form.name.trim()) {
      setError("Name is required.")
      return
    }

    try {
      setSaving(true)
      setError("")
      await addFriend(user.uid, {
        name: form.name.trim(),
        nickname: form.nickname.trim(),
        phone: form.phone.trim(),
        birthday,   
        metPlace: form.metPlace.trim(),
        remarks: form.remarks.trim(),
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        photoUrl: photo
      })
      close()
    } catch (err) {
      console.error(err)
      setError("Could not save this friend. Check your connection and try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        className="flex-1 bg-black"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between border-b border-neutral-800 px-5 pb-3 pt-4">
          <TouchableOpacity onPress={close} hitSlop={12}>
            <Text className="text-base text-gray-400">Cancel</Text>
          </TouchableOpacity>
          <Text className="text-lg font-bold text-white">New Friend</Text>
          <TouchableOpacity onPress={handleSave} disabled={saving} hitSlop={12}>
            {saving ? (
              <ActivityIndicator color="#99FF00" />
            ) : (
              <Text className="text-base font-semibold text-[#99FF00]">Save</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Photo */}
          <View className="mb-6 items-center">
            <View className="h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-gray-600 bg-gray-700">
              {photo ? (
                <Image
                  source={{ uri: photo }}
                  style={{ width: "100%", height: "100%" }}
                  contentFit="cover"
                />
              ) : (
                <MaterialIcons name="person" size={64} color="#9ca3af" />
              )}
            </View>

            <View className="mt-4 flex-row">
              <TouchableOpacity onPress={() => choosePhoto("camera")} className="mr-3">
                <View className="flex-row items-center rounded-full bg-gray-700/60 px-4 py-2">
                  <MaterialIcons name="photo-camera" size={18} color="#fff" />
                  <Text className="ml-2 text-sm text-white">Camera</Text>
                </View>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => choosePhoto("gallery")}>
                <View className="flex-row items-center rounded-full bg-gray-700/60 px-4 py-2">
                  <MaterialIcons name="photo-library" size={18} color="#fff" />
                  <Text className="ml-2 text-sm text-white">Gallery</Text>
                </View>
              </TouchableOpacity>
            </View>

            {photo ? (
              <TouchableOpacity onPress={() => setPhoto("")} className="mt-3">
                <Text className="text-sm text-red-400">Remove photo</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <Field label="Name *" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Nimal Perera" />
          <Field label="Nickname" value={form.nickname} onChange={(v) => setForm({ ...form, nickname: v })} placeholder="Nim" />
          <Field label="Phone" keyboardType="phone-pad" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="077 123 4567" />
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
          <Field label="Where we met" value={form.metPlace} onChange={(v) => setForm({ ...form, metPlace: v })} placeholder="Kandy" />
          <Field label="Tags (comma separated)" value={form.tags} onChange={(v) => setForm({ ...form, tags: v })} placeholder="university, cricket" />
          <Field label="Remarks" multiline value={form.remarks} onChange={(v) => setForm({ ...form, remarks: v })} placeholder="Things to remember about them" />

          {error ? (
            <View className="mt-1 rounded-xl border border-red-800 bg-red-950 px-4 py-3">
              <Text className="text-sm text-red-300">{error}</Text>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  )
}

type FieldProps = {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  multiline?: boolean
  keyboardType?: "default" | "phone-pad"
}

const Field = ({ label, value, onChange, placeholder, multiline, keyboardType }: FieldProps) => (
  <View className="mb-4">
    <Text className="mb-1.5 text-base font-bold text-gray-500">{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor="gray"
      multiline={multiline}
      keyboardType={keyboardType}
      textAlignVertical={multiline ? "top" : "center"}
      className={`rounded-3xl bg-gray-600/30 px-4 text-base text-white ${
        multiline ? "min-h-[100px] py-3" : "py-4"
      }`}
    />
  </View>
)

export default AddFriendModal