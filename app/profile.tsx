import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../contexts/AuthContext";
import { signOut } from "../services/auth";
import { getWordBook, getStoryBook } from "../services/storage";
import { pullCloudDataToLocal } from "../services/sync";
import ProfileAvatar from "../components/ProfileAvatar";
import StatCard from "../components/StatCard";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isSignedIn } = useAuth();
  const [wordCount, setWordCount] = useState(0);
  const [storyCount, setStoryCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  const loadStats = async () => {
    const words = await getWordBook();
    const stories = await getStoryBook();
    setWordCount(words.length);
    setStoryCount(stories.length);
  };

  const handleSync = async () => {
    if (!isSignedIn) return;
    setSyncing(true);
    try {
      await pullCloudDataToLocal();
      await loadStats();
    } catch (e) {
      console.warn("[Profile] Sync failed:", e);
    } finally {
      setSyncing(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/");
        },
      },
    ]);
  };

  if (!isSignedIn) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Profile</Text>
          <View style={{ width: 50 }} />
        </View>

        <View style={styles.signedOutContainer}>
          <Text style={styles.signedOutIcon}>🔑</Text>
          <Text style={styles.signedOutTitle}>Not signed in</Text>
          <Text style={styles.signedOutText}>
            Sign in to sync your progress across devices and unlock cloud
            features.
          </Text>
          <TouchableOpacity
            style={styles.signInBtn}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.signInBtnText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Profile</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar & Name */}
        <View style={styles.avatarSection}>
          <ProfileAvatar
            photoURL={user?.photoURL ?? null}
            displayName={user?.displayName ?? "User"}
            size={80}
          />
          <Text style={styles.displayName}>
            {user?.displayName ?? "User"}
          </Text>
          <Text style={styles.email}>{user?.email ?? ""}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard label="Words" value={wordCount} />
          <StatCard label="Stories" value={storyCount} />
        </View>

        {/* Sync */}
        <TouchableOpacity
          style={styles.syncBtn}
          onPress={handleSync}
          disabled={syncing}
        >
          {syncing ? (
            <ActivityIndicator size="small" color={COLORS.accent} />
          ) : (
            <Text style={styles.syncBtnText}>Sync Now</Text>
          )}
        </TouchableOpacity>

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 60,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backBtn: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xl,
    fontWeight: "700",
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  avatarSection: {
    alignItems: "center",
    gap: SPACING.sm,
  },
  displayName: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xl,
    fontWeight: "700",
  },
  email: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  statsRow: {
    flexDirection: "row",
    gap: SPACING.md,
  },
  syncBtn: {
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
  },
  syncBtnText: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
  signOutBtn: {
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  signOutText: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
  signedOutContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.xl,
  },
  signedOutIcon: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  signedOutTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xl,
    fontWeight: "700",
    marginBottom: SPACING.sm,
  },
  signedOutText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  signInBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  signInBtnText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
});
