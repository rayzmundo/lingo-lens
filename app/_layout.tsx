import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View, ActivityIndicator } from "react-native";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { initPurchases } from "../services/purchases";
import { createUserDocument } from "../services/firestore";
import { migrateLocalDataToCloud, pullCloudDataToLocal } from "../services/sync";
import { COLORS } from "../constants/theme";

function RootLayoutNav() {
  const { user, loading } = useAuth();

  useEffect(() => {
    initPurchases();
  }, []);

  useEffect(() => {
    if (!user) return;
    createUserDocument({
      uid: user.uid,
      displayName: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
    })
      .then(() => migrateLocalDataToCloud())
      .then(() => pullCloudDataToLocal())
      .catch((e) => console.warn("[Sync] Initial sync failed:", e));
  }, [user]);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: COLORS.background,
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
          animation: "slide_from_right",
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
