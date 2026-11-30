// src/app/(dashboard)/_layout.tsx
import { Tabs } from "expo-router"
import { Pressable, View } from "react-native"
import MaterialIcons from "@react-native-vector-icons/material-icons"

const ACTIVE = "#99FF00"
const INACTIVE = "#6b7280"

const DashboardLayout = () => {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: ACTIVE,
        tabBarInactiveTintColor: INACTIVE,
        tabBarStyle: {
          backgroundColor: "#000",
          borderTopColor: "#1f1f1f",
          height: 64
        },
        sceneStyle: { backgroundColor: "#000" }
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialIcons
              name={focused ? "home" : "home-filled"}
              size={size + 2}
              color={color}
            />
          )
        }}
      />

      <Tabs.Screen
        name="mic"
        options={{
          tabBarIcon: ({ color, size, focused }) => (
            <MaterialIcons
              name={focused ? "mic" : "mic-none"}
              size={size + 2}
              color={color}
            />
          )
        }}
      />

      <Tabs.Screen
        name="add"
        options={{
          tabBarButton: (props) => (
            <Pressable
              onPress={props.onPress}
              style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
            >
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: ACTIVE,
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: -24,
                  borderWidth: 4,
                  borderColor: "#000"
                }}
              >
                <MaterialIcons name="add" size={32} color="#000" />
              </View>
            </Pressable>
          )
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="settings" size={size + 2} color={color} />
          )
        }}
      />

            <Tabs.Screen
        name="notifications"
        options={{
            tabBarIcon: ({ color, size, focused }) => (
            <MaterialIcons
                name={focused ? "notifications" : "notifications-none"}
                size={size + 2}
                color={color}
            />
            )
        }}
        />
    </Tabs>
  )
}

export default DashboardLayout