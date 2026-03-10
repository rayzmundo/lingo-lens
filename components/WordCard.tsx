import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import * as Speech from "expo-speech";
import { SavedWord } from "../services/storage";
import { LANGUAGES } from "../constants/languages";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

interface Props {
  word: SavedWord;
  onDelete?: (id: string) => void;
}

export default function WordCard({ word, onDelete }: Props) {
  const lang = LANGUAGES.find((l) => l.code === word.languageCode);

  const speak = () => {
    if (lang) {
      Speech.speak(word.translated, { language: lang.speechLang, rate: 0.8 });
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{word.category}</Text>
        </View>
        <Text style={styles.langTag}>
          {lang?.flag} {word.languageName}
        </Text>
      </View>
      <Text style={styles.english}>{word.english}</Text>
      <Text style={styles.translated}>{word.translated}</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.btn} onPress={speak}>
          <Text style={styles.btnText}>🔊 Listen</Text>
        </TouchableOpacity>
        {onDelete && (
          <TouchableOpacity
            style={[styles.btn, styles.deleteBtn]}
            onPress={() => onDelete(word.id)}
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
  categoryBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  categoryText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xs,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  langTag: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  english: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    marginBottom: 2,
  },
  translated: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.xl,
    fontWeight: "700",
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
