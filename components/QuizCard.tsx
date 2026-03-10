import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import * as Speech from "expo-speech";
import { SavedWord } from "../services/storage";
import { LANGUAGES } from "../constants/languages";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

interface Props {
  word: SavedWord;
  onResult: (correct: boolean) => void;
}

export default function QuizCard({ word, onResult }: Props) {
  const [revealed, setRevealed] = useState(false);
  const lang = LANGUAGES.find((l) => l.code === word.languageCode);

  const speak = () => {
    if (lang) {
      Speech.speak(word.translated, { language: lang.speechLang, rate: 0.8 });
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.langLabel}>
        {lang?.flag} {word.languageName}
      </Text>
      <Text style={styles.prompt}>What is this in {word.languageName}?</Text>
      <Text style={styles.english}>{word.english}</Text>

      {!revealed ? (
        <TouchableOpacity
          style={styles.revealBtn}
          onPress={() => {
            setRevealed(true);
            speak();
          }}
        >
          <Text style={styles.revealText}>Tap to Reveal</Text>
        </TouchableOpacity>
      ) : (
        <>
          <Text style={styles.answer}>{word.translated}</Text>
          <TouchableOpacity style={styles.listenBtn} onPress={speak}>
            <Text style={styles.listenText}>🔊 Listen Again</Text>
          </TouchableOpacity>
          <View style={styles.resultRow}>
            <TouchableOpacity
              style={[styles.resultBtn, styles.gotIt]}
              onPress={() => onResult(true)}
            >
              <Text style={styles.resultText}>Got it ✓</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.resultBtn, styles.learning]}
              onPress={() => onResult(false)}
            >
              <Text style={styles.resultText}>Still Learning</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: "center",
    marginHorizontal: SPACING.lg,
  },
  langLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    marginBottom: SPACING.lg,
  },
  prompt: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.md,
    marginBottom: SPACING.sm,
  },
  english: {
    color: COLORS.text,
    fontSize: FONT_SIZES.hero,
    fontWeight: "700",
    marginBottom: SPACING.xl,
    textAlign: "center",
  },
  revealBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  revealText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
  answer: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.hero,
    fontWeight: "700",
    marginBottom: SPACING.md,
    textAlign: "center",
  },
  listenBtn: {
    marginBottom: SPACING.lg,
  },
  listenText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
  },
  resultRow: {
    flexDirection: "row",
    gap: SPACING.md,
  },
  resultBtn: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: "center",
  },
  gotIt: {
    backgroundColor: COLORS.success,
  },
  learning: {
    backgroundColor: COLORS.warning,
  },
  resultText: {
    color: COLORS.background,
    fontSize: FONT_SIZES.md,
    fontWeight: "700",
  },
});
