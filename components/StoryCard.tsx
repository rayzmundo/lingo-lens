import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import * as Speech from "expo-speech";
import { SavedStory } from "../services/storage";
import { LANGUAGES } from "../constants/languages";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

interface Props {
  story: SavedStory;
  onDelete?: (id: string) => void;
}

export default function StoryCard({ story, onDelete }: Props) {
  const lang = LANGUAGES.find((l) => l.code === story.languageCode);

  const speak = () => {
    if (lang) {
      Speech.speak(story.story, { language: lang.speechLang, rate: 0.8 });
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.storyBadge}>
          <Text style={styles.storyBadgeText}>STORY</Text>
        </View>
        <Text style={styles.langTag}>
          {lang?.flag} {story.languageName}
        </Text>
      </View>
      <Text style={styles.words}>{story.words.join(", ")}</Text>
      <Text style={styles.storyText}>{story.story}</Text>
      <View style={styles.divider} />
      <Text style={styles.translationLabel}>English</Text>
      <Text style={styles.translation}>{story.translation}</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.btn} onPress={speak}>
          <Text style={styles.btnText}>🔊 Listen</Text>
        </TouchableOpacity>
        {onDelete && (
          <TouchableOpacity
            style={[styles.btn, styles.deleteBtn]}
            onPress={() => onDelete(story.id)}
          >
            <Text style={styles.btnText}>✕ Remove</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  storyBadge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  storyBadgeText: {
    color: COLORS.background,
    fontSize: FONT_SIZES.xs,
    fontWeight: "600",
  },
  langTag: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  words: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    marginBottom: SPACING.sm,
  },
  storyText: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.md,
    lineHeight: 24,
    marginBottom: SPACING.md,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.surface,
    marginBottom: SPACING.sm,
  },
  translationLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: SPACING.xs,
  },
  translation: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  actions: {
    flexDirection: "row",
    gap: SPACING.sm,
  },
  btn: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  deleteBtn: {
    backgroundColor: "rgba(233,69,96,0.3)",
  },
  btnText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
});
