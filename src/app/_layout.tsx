import "../global.css"
import { AuthProvider } from "@/context/AuthContext"
import { LoaderProvider } from "@/context/LoaderContext"
import { Slot } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { StatusBar } from "expo-status-bar"
import { ThemeProvider, DarkTheme } from "@react-navigation/native"
import { View } from "react-native"

const RootLayout = () => {
  return (
    <LoaderProvider>
      <AuthProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: "black" }}>
          <StatusBar style="light" />
          <Slot />
        </SafeAreaView>
      </AuthProvider>
    </LoaderProvider>
  )
}

export default RootLayout