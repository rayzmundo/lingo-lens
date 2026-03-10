import React, { useState, useCallback, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import * as Speech from "expo-speech";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

interface Props {
  story: string;
  translation: string;
  speechLang: string;
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?。！？])\s*/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export default function StoryLineByLine({
  story,
  translation,
  speechLang,
}: Props) {
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const isSpeakingRef = useRef(false);

  const stopSpeaking = useCallback(() => {
    isSpeakingRef.current = false;
    Speech.stop();
    setActiveLine(null);
    setActiveWordIndex(null);
  }, []);

  const speakLineWordByWord = useCallback(
    (lineIndex: number, words: string[]) => {
      if (!isSpeakingRef.current) return;

      let wordIdx = 0;

      const speakNext = () => {
        if (!isSpeakingRef.current || wordIdx >= words.length) {
          if (isSpeakingRef.current) {
            isSpeakingRef.current = false;
            setActiveLine(null);
            setActiveWordIndex(null);
          }
          return;
        }

        setActiveWordIndex(wordIdx);
        const currentIdx = wordIdx;
        wordIdx++;

        Speech.speak(words[currentIdx], {
          language: speechLang,
          rate: 0.7,
          onDone: speakNext,
          onError: speakNext,
        });
      };

      speakNext();
    },
    [speechLang]
  );

  const handlePlayLine = useCallback(
    (lineIndex: number, lineText: string) => {
      if (isSpeakingRef.current) {
        stopSpeaking();
        return;
      }

      const words = lineText.split(/\s+/).filter((w) => w.length > 0);
      if (words.length === 0) return;

      isSpeakingRef.current = true;
      setActiveLine(lineIndex);
      setActiveWordIndex(null);
      speakLineWordByWord(lineIndex, words);
    },
    [speakLineWordByWord, stopSpeaking]
  );

  const storyLines = splitSentences(story);
  const translationLines = splitSentences(translation);

  return (
    <View style={styles.container}>
      {storyLines.map((line, i) => {
        const words = line.split(/\s+/).filter((w) => w.length > 0);
        const translationLine = translationLines[i] ?? "";
        const isActive = activeLine === i;

        return (
          <View key={i} style={styles.lineBlock}>
            <View style={styles.lineRow}>
              <TouchableOpacity
                style={[styles.playBtn, isActive && styles.playBtnActive]}
                onPress={() => handlePlayLine(i, line)}
              >
                <Text style={styles.playIcon}>{isActive ? "⏹" : "▶"}</Text>
              </TouchableOpacity>
              <View style={styles.textBlock}>
                <Text style={styles.targetLine}>
                  {words.map((word, wi) => (
                    <Text
                      key={wi}
                      style={
                        isActive && activeWordIndex === wi
                          ? styles.highlightedWord
                          : styles.normalWord
                      }
                    >
                      {word}
                      {wi < words.length - 1 ? " " : ""}
                    </Text>
                  ))}
                </Text>
                <Text style={styles.translationLine}>{translationLine}</Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  lineBlock: {
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  lineRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.sm,
  },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  playBtnActive: {
    backgroundColor: COLORS.primary,
  },
  playIcon: {
    fontSize: 14,
  },
  textBlock: {
    flex: 1,
  },
  targetLine: {
    fontSize: FONT_SIZES.md,
    lineHeight: 24,
    marginBottom: SPACING.xs,
  },
  normalWord: {
    color: COLORS.accent,
  },
  highlightedWord: {
    color: COLORS.background,
    backgroundColor: COLORS.accent,
    borderRadius: 4,
  },
  translationLine: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    lineHeight: 20,
  },
});
