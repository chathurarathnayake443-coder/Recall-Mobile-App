import { View, Text, TouchableOpacity } from "react-native"
import { Image } from "expo-image"
import MaterialIcons from "@react-native-vector-icons/material-icons"
import { Friend } from "@/types/friend"

type Props = {
  friend: Friend
  onPress?: (friend: Friend) => void
}

const FriendCard = ({ friend, onPress }: Props) => {
  const initial = friend.name.trim().charAt(0).toUpperCase() || "?"

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress?.(friend)}
      style={{ width: "48%", marginBottom: 12 }}
    >
      <View
        className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900"
        style={{ aspectRatio: 0.75 }}
      >
    
        <View style={{ flex: 3 }}>
          {friend.photoUrl ? (
            <Image
              source={{ uri: friend.photoUrl }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          ) : (
            <View className="flex-1 items-center justify-center bg-gray-700">
              <Text className="text-5xl font-bold text-white">{initial}</Text>
            </View>
          )}
        </View>

        <View style={{ flex: 1 }} className="justify-center px-3">
          <Text className="text-base font-semibold text-white" numberOfLines={1}>
            {friend.name}
          </Text>
          <View className="mt-0.5 flex-row items-center">
            <MaterialIcons name="place" size={13} color="#9ca3af" />
            <Text className="ml-1 flex-1 text-xs text-gray-400" numberOfLines={1}>
              {friend.metPlace || "Place not added"}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}

export default FriendCard