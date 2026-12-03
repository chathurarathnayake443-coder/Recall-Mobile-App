import { View, Text, FlatList, ActivityIndicator } from "react-native"
import { useRouter } from "expo-router"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import FriendCard from "@/components/FriendCard"
import { useFriends } from "@/hooks/useFriends"

const HomeScreen = () => {
  const router = useRouter()
  const { friends, loading, error } = useFriends()

  return (
    <View className="flex-1 bg-black px-5 pt-4">
      <Text className="mb-5 text-3xl font-bold text-[#99FF00]">All Friends</Text>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#99FF00" />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-red-300">{error}</Text>
        </View>
      ) : (
        <FlatList
          data={friends}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between" }}
          renderItem={({ item }) => (
            <FriendCard
              friend={item}
              onPress={(f) => {
                console.log("CARD PRESSED", f.id)
                router.push({ pathname: "/friend/[id]", params: { id: f.id } })
                }}
            />
          )}
          contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center">
              <MaterialIcons name="people-outline" size={64} color="#4b5563" />
              <Text className="mt-4 text-lg font-semibold text-white">
                No friends yet
              </Text>
              <Text className="mt-1 text-center text-gray-500">
                Tap the + button to add your first friend.
              </Text>
            </View>
          }
        />
      )}
    </View>
  )
}

export default HomeScreen