import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, ScrollView, Platform, ActivityIndicator} from "react-native"
import React, { useState } from "react"
import { Link, useRouter } from "expo-router"
import { login } from "@/service/auth.service"
import { useLoader } from "@/hooks/useLoader"
import "../../global.css"
import RecallLogo from "@/assets/images/recall-logo.png"
import { Image } from "expo-image"

const LoginScreen = () => {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const { showLoader, hideLoader, isLoading } = useLoader()

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError("Enter your email and password.")
      return
    }

    try {
      setError("")
      showLoader()
      await login(email.trim(), password)
      router.replace("/home")
    } catch (err) {
      console.error(err)
      setError("Incorrect email or password.")
    } finally {
      hideLoader()
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-black"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerClassName="flex-grow justify-center px-6 py-10"
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex">
            <Text className="text-white transform -translate-y-40 font-bold text-center">Welcome to Recall</Text>
        </View>
        <View>
            <Image
            source={RecallLogo}
            style={{ width: 100, height: 100, alignSelf: "center"}}
            contentFit="contain"
            />
        </View>
        <View className="flex flex-row gap-2 items-center justify-center mb-10">
            <Text className="text-white text-xl font-bold">Memorize all People You Meet !</Text>
        </View>

        <Text className="mb-1.5 text-lg font-bold text-gray-500">Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor="gray"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          className="mb-4 rounded-full bg-gray-600/30 p-4 text-base text-white items-center"
        />

        <Text className="mb-1.5 text-lg font-bold text-gray-500">Password</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Your password"
          placeholderTextColor="gray"
          secureTextEntry
          autoCapitalize="none"
          className="mb-4 rounded-full bg-gray-600/30 p-4 text-base text-white items-center"
        />

        {error ? (
          <View className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
            <Text className="text-sm text-red-700">{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          onPress={handleLogin}
          disabled={isLoading}
          activeOpacity={0.8}
          className={`mt-2 items-center rounded-xl py-3.5 ${
            isLoading ? "bg-blue-400" : "bg-[#99FF00]"
          }`}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-base font-extrabold text-black">Log in</Text>
          )}
        </TouchableOpacity>

        <View className="mt-6 flex-row justify-center">
          <Text className="text-gray-500">No account yet? </Text>
          <Link href="/register" style={{ color: "#fff", fontWeight: "600" }}>
            Create one
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default LoginScreen