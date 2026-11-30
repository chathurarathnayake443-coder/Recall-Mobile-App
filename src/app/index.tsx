import { Redirect } from "expo-router"
import "../global.css"
import { useAuth } from "@/hooks/useAuth"
import { ActivityIndicator, View } from "react-native"

const IndexScreen = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size={"large"} color={"black"} />
      </View>
    )
  }

  if (user) {
    return <Redirect href={"/home"} />
  } else {
    return <Redirect href={"/register"} />
  }
}

export default IndexScreen