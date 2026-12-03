import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MiniPlayer, C } from "@/components/music-ui";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 8 : Math.max(insets.bottom, 8);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Tabs screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.lime,
        tabBarInactiveTintColor: C.dim,
        tabBarLabelStyle: { fontSize: 9, fontWeight: "700", paddingBottom: 2 },
        tabBarIconStyle: { marginTop: 2 },
        tabBarStyle: {
          position: "absolute",
          height: 57 + bottomPadding,
          paddingTop: 5,
          paddingBottom: bottomPadding,
          backgroundColor: C.bg,
          borderTopColor: C.line,
          borderTopWidth: 1,
          elevation: 0,
        },
      }}>
        <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ focused, size }) => <Ionicons name="home-outline" color={focused ? C.lime : C.dim} size={size} /> }} />
        <Tabs.Screen name="library" options={{ title: "Library", tabBarIcon: ({ focused, size }) => <Ionicons name="musical-notes-outline" color={focused ? C.lime : C.dim} size={size} /> }} />
        <Tabs.Screen name="playlists" options={{ title: "Playlists", tabBarIcon: ({ focused, size }) => <Ionicons name="albums-outline" color={focused ? C.lime : C.dim} size={size} /> }} />
        <Tabs.Screen name="favorites" options={{ title: "Favorites", tabBarIcon: ({ focused, size }) => <Ionicons name="heart-outline" color={focused ? C.lime : C.dim} size={size} /> }} />
      </Tabs>
      <MiniPlayer />
    </View>
  );
}
