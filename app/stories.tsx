import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import StoryCard from "../components/StoryCard";
import { getStoryBook, clearStoryBook, SavedStory } from "../services/storage";
import { removeStorySynced } from "../services/sync";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

export default function StoriesScreen() {
  const router = useRouter();
  const [stories, setStories] = useState<SavedStory[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadStories();
    }, [])
  );

  const loadStories = async () => {
    const saved = await getStoryBook();
    setStories(saved);
  };

  const handleDelete = async (id: string) => {
    await removeStorySynced(id);
    loadStories();
  };

  const handleClearAll = () => {
    Alert.alert("Clear Stories", "Remove all saved stories?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear All",
        style: "destructive",
        onPress: async () => {
          await clearStoryBook();
          setStories([]);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Stories</Text>
        {stories.length > 0 && (
          <TouchableOpacity onPress={handleClearAll}>
            <Text style={styles.clearBtn}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {stories.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📖</Text>
          <Text style={styles.emptyTitle}>No saved stories yet</Text>
          <Text style={styles.emptyText}>
            Use the camera to identify objects and save generated stories.
          </Text>
          <TouchableOpacity
            style={styles.goBtn}
            onPress={() => router.back()}
          >
            <Text style={styles.goBtnText}>Start Scanning</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={stories}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <StoryCard story={item} onDelete={handleDelete} />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  clearBtn: {
    color: COLORS.primary,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
  list: {
    padding: SPACING.lg,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.xl,
  },
  emptyIcon: { fontSize: 64, marginBottom: SPACING.lg },
  emptyTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xl,
    fontWeight: "700",
    marginBottom: SPACING.sm,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  goBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  goBtnText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
});
