import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Animated,
  Easing,
  Linking,
  Keyboard
} from "react-native"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import FriendCard from "@/components/FriendCard"
import { useFriends } from "@/hooks/useFriends"
import { useVoiceSearch } from "@/hooks/useVoiceSearch"

// Only suggestions: any sentence works
const EXAMPLES = [
  "Friends I met at IJSE",
  "Birthdays this week",
  "Friends who like photography",
  "Friends I added this month"
]

const VoiceSearchScreen = () => {
  const router = useRouter()
  const { friends, loading } = useFriends()
  const { status, error, denied, query, results, toggleListening, searchText } =
    useVoiceSearch(friends)
  const [typed, setTyped] = useState("")

  const listening = status === "listening"
  const thinking = status === "thinking"

  // Pulsing ring while listening
  const pulse = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (!listening) {
      pulse.stopAnimation()
      pulse.setValue(0)
      return
    }
    const loop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true
      })
    )
    loop.start()
    return () => loop.stop()
  }, [listening, pulse])

  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] })
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] })

  const run = (text: string) => {
    const t = text.trim()
    if (!t) return
    Keyboard.dismiss()
    setTyped("")
    searchText(t)
  }

  const header = (
    <View className="items-center pb-4">
      <Text className="mb-1 self-start text-3xl font-bold text-[#99FF00]">Voice Search</Text>
      <Text className="mb-6 self-start text-sm text-gray-500">
        Ask anything about your friends
      </Text>

      {/* Mic button */}
      <View style={{ width: 112, height: 112, alignItems: "center", justifyContent: "center" }}>
        <Animated.View
          style={{
            position: "absolute",
            width: 112,
            height: 112,
            borderRadius: 56,
            backgroundColor: "#f87171",
            opacity: ringOpacity,
            transform: [{ scale: ringScale }]
          }}
        />
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={toggleListening}
          disabled={thinking || loading}
        >
          <View
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: listening ? "#ef4444" : "#99FF00",
              opacity: thinking || loading ? 0.5 : 1
            }}
          >
            <MaterialIcons
              name={listening ? "stop" : "mic"}
              size={44}
              color={listening ? "#fff" : "#000"}
            />
          </View>
        </TouchableOpacity>
      </View>

      <Text className="mt-4 text-center text-base text-gray-400">
        {listening
          ? "Listening… tap to stop"
          : thinking
          ? "Understanding your request…"
          : "Tap the mic and ask about your friends"}
      </Text>
      {thinking ? <ActivityIndicator color="#99FF00" style={{ marginTop: 10 }} /> : null}

      {error ? (
        <View className="mt-4 w-full rounded-xl border border-red-800 bg-red-950 px-4 py-3">
          <Text className="text-sm text-red-300">{error}</Text>
          {denied ? (
            <TouchableOpacity onPress={() => Linking.openSettings()} className="mt-2">
              <Text className="text-sm font-semibold text-white">Open Settings</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      {/* Typing works too, through the same pipeline */}
      <View className="mt-5 w-full flex-row items-center rounded-full bg-gray-600/30 pl-5 pr-2">
        <TextInput
          value={typed}
          onChangeText={setTyped}
          placeholder="…or type a request"
          placeholderTextColor="gray"
          returnKeyType="search"
          onSubmitEditing={() => run(typed)}
          editable={!thinking}
          className="flex-1 py-4 text-base text-white"
        />
        <TouchableOpacity onPress={() => run(typed)} hitSlop={10} disabled={thinking}>
          <View className="h-10 w-10 items-center justify-center rounded-full bg-[#99FF00]">
            <MaterialIcons name="arrow-upward" size={22} color="#000" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Example chips, shown before the first search */}
      {status === "idle" || status === "error" ? (
        <View className="mt-5 w-full flex-row flex-wrap">
          {EXAMPLES.map((example) => (
            <TouchableOpacity key={example} onPress={() => run(example)} disabled={thinking}>
              <View className="mb-2 mr-2 rounded-full bg-gray-700/60 px-3 py-2">
                <Text className="text-sm text-gray-300">{example}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ) : null}

      {/* What was heard and understood */}
      {status === "done" && query ? (
        <View className="mt-5 w-full rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <Text className="text-xs uppercase text-gray-500">You said</Text>
          <Text className="mt-0.5 text-base text-white">“{query.transcript}”</Text>
          <Text className="mt-3 text-xs uppercase text-gray-500">Searching for</Text>
          <Text className="mt-0.5 text-base text-[#99FF00]">{query.summary}</Text>
          <Text className="mt-3 text-sm text-gray-400">
            {query.unsupported
              ? "I can search by name, place met, interests, birthdays and when you added someone."
              : `${results.length} ${results.length === 1 ? "friend" : "friends"} found`}
          </Text>
        </View>
      ) : null}
    </View>
  )

  return (
    <View className="flex-1 bg-black">
      <FlatList
        data={status === "done" ? results : []}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 20, paddingBottom: 110 }}
        ListHeaderComponent={header}
        renderItem={({ item }) => (
          <FriendCard
            friend={item}
            onPress={(f) => router.push({ pathname: "/friend/[id]", params: { id: f.id } })}
          />
        )}
        ListEmptyComponent={
    status === "done" && query && !query.unsupported ? (
    <View className="items-center pt-6">
      <MaterialIcons name="search-off" size={56} color="#4b5563" />
      <Text className="mt-3 text-lg font-semibold text-white">No friends matched</Text>
      <Text className="mt-1 px-6 text-center text-gray-500">
        Try different words, or check the details saved on your friends.
      </Text>
    </View>
  ) : undefined   // was: null
}
      />
    </View>
  )
}

export default VoiceSearchScreen