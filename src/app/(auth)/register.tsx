import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  ActivityIndicator
} from "react-native"
import React, { useState } from "react"
import { Link, useRouter } from "expo-router"
import { Image } from "expo-image"
import { register } from "@/service/auth.service"
import { useLoader } from "@/hooks/useLoader"
import RecallLogo from "../../../assets/images/recall-logo.png"

const RegisterScreen = () => {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [conPassword, setConPassword] = useState("")
  const [error, setError] = useState("")
  const { showLoader, hideLoader, isLoading } = useLoader()

  const handleRegister = async () => {
    if (!email.trim() || !password || !conPassword) {
      setError("Fill in all fields.")
      return
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }
    if (password !== conPassword) {
      setError("Passwords do not match.")
      return
    }

    try {
      setError("")
      showLoader()
      await register(email.trim(), password)
      router.replace("/home")
    } catch (err) {
      console.error(err)
      setError("Could not create the account. Check your details and try again.")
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
        <View className="self-center">
          <Image
            source={RecallLogo}
            style={{ width: 80, height: 80 }}
            contentFit="contain"
          />
        </View>

        <Text className="mb-10 mt-6 text-center text-xl font-bold text-white">
          Create your account
        </Text>

        <Text className="mb-1.5 text-lg font-bold text-gray-500">Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor="gray"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          className="mb-4 rounded-full bg-gray-600/30 p-4 text-base text-white"
        />

        <Text className="mb-1.5 text-lg font-bold text-gray-500">Password</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          placeholderTextColor="gray"
          secureTextEntry
          autoCapitalize="none"
          className="mb-4 rounded-full bg-gray-600/30 p-4 text-base text-white"
        />

        <Text className="mb-1.5 text-lg font-bold text-gray-500">
          Confirm password
        </Text>
        <TextInput
          value={conPassword}
          onChangeText={setConPassword}
          placeholder="Repeat your password"
          placeholderTextColor="gray"
          secureTextEntry
          autoCapitalize="none"
          className="mb-4 rounded-full bg-gray-600/30 p-4 text-base text-white"
        />

        {error ? (
          <View className="mb-4 rounded-xl border border-red-800 bg-red-950 px-4 py-3">
            <Text className="text-sm text-red-300">{error}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          onPress={handleRegister}
          disabled={isLoading}
          activeOpacity={0.8}
          className={`mt-2 items-center rounded-xl py-3.5 ${
            isLoading ? "bg-gray-600" : "bg-[#99FF00]"
          }`}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-base font-extrabold text-black">
              Create account
            </Text>
          )}
        </TouchableOpacity>

        <View className="mt-6 flex-row justify-center">
          <Text className="text-gray-500">Already have an account? </Text>
          <Link href="/login" style={{ color: "#fff", fontWeight: "600" }}>
            Log in
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default RegisterScreen