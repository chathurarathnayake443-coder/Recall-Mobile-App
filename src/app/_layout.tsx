import "../global.css"
import { AuthProvider } from "@/context/AuthContext"
import { LoaderProvider } from "@/context/LoaderContext"
import { Stack } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { StatusBar } from "expo-status-bar"
import { ThemeProvider, DarkTheme } from "@react-navigation/native"
import { View } from "react-native"
import { SettingsProvider } from "@/context/SettingsContext"

const RootLayout = () => {
  return (
    <LoaderProvider>
      <AuthProvider>
        <SettingsProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: "black" }}>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: "#000" }
            }}
          />
        </SafeAreaView>
        </SettingsProvider>
      </AuthProvider>
    </LoaderProvider>
  )
}

export default RootLayout