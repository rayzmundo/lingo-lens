import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
} from "react-native";
import * as Speech from "expo-speech";
import { Language } from "../constants/languages";
import { TranslationResult } from "../services/translation";
import { IdentifiedObject } from "../services/vision";
import { SavedWord, SavedStory } from "../services/storage";
import { saveWordSynced, saveStorySynced } from "../services/sync";
import { StoryResult } from "../services/story";
import StoryLineByLine from "./StoryLineByLine";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

interface Props {
  objects: IdentifiedObject[];
  translations: TranslationResult[];
  language: Language;
  loading: boolean;
  story: StoryResult | null;
  storyLoading: boolean;
  onDismiss: () => void;
  photoUri?: string | null;
}

export default function ResultOverlay({
  objects,
  translations,
  language,
  loading,
  story,
  storyLoading,
  onDismiss,
  photoUri,
}: Props) {
  const speak = (text: string) => {
    Speech.speak(text, { language: language.speechLang, rate: 0.8 });
  };

  const handleSave = (obj: IdentifiedObject, translation: TranslationResult) => {
    const word: SavedWord = {
      id: `${obj.name}-${language.code}-${Date.now()}`,
      english: translation.original,
      translated: translation.translated,
      languageCode: language.code,
      languageName: language.name,
      category: obj.category,
      savedAt: Date.now(),
    };
    saveWordSynced(word);
  };

  const handleSaveStory = () => {
    if (!story) return;
    const saved: SavedStory = {
      id: `story-${language.code}-${Date.now()}`,
      story: story.story,
      translation: story.translation,
      languageCode: language.code,
      languageName: language.name,
      words: objects.map((o) => o.name),
      savedAt: Date.now(),
    };
    saveStorySynced(saved);
  };

  if (loading) {
    return (
      <View style={styles.overlay}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Identifying objects...</Text>
        </View>
      </View>
    );
  }

  if (objects.length === 0) return null;

  return (
    <View style={styles.overlay}>
      <TouchableOpacity style={styles.dismissArea} onPress={onDismiss} />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>
          {language.flag} Found {objects.length} object
          {objects.length !== 1 ? "s" : ""}
        </Text>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Labeled photo */}
          {photoUri && (
            <View style={styles.photoContainer}>
              <Image source={{ uri: photoUri }} style={styles.photo} resizeMode="cover" />
              {objects.map((obj, i) => {
                const t = translations[i];
                if (!t || obj.x == null || obj.y == null) return null;
                const clampedX = Math.min(Math.max(obj.x, 0.1), 0.9);
                const clampedY = Math.min(Math.max(obj.y, 0.05), 0.95);
                return (
                  <View
                    key={`label-${i}`}
                    style={[
                      styles.labelChip,
                      {
                        left: `${clampedX * 100}%` as any,
                        top: `${clampedY * 100}%` as any,
                        transform: [{ translateX: -50 }],
                      },
                    ]}
                  >
                    <Text style={styles.labelTranslated}>{t.translated}</Text>
                    <Text style={styles.labelOriginal}>{t.original}</Text>
                  </View>
                );
              })}
            </View>
          )}

          {objects.map((obj, i) => {
            const t = translations[i];
            if (!t) return null;
            return (
              <View key={i} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.categoryBadge}>
                    <Text style={styles.categoryText}>{obj.category}</Text>
                  </View>
                </View>
                <Text style={styles.english}>{t.original}</Text>
                <Text style={styles.translated}>{t.translated}</Text>
                <Text style={styles.description}>{obj.description}</Text>
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => speak(t.translated)}
                  >
                    <Text style={styles.actionIcon}>🔊</Text>
                    <Text style={styles.actionText}>Listen</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.saveBtn]}
                    onPress={() => handleSave(obj, t)}
                  >
                    <Text style={styles.actionIcon}>📌</Text>
                    <Text style={styles.actionText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          {/* Story Section */}
          {(storyLoading || story) && (
            <View style={styles.storySection}>
              <View style={styles.storySectionHeader}>
                <View style={styles.storyBadge}>
                  <Text style={styles.storyBadgeText}>STORY</Text>
                </View>
                <Text style={styles.storySectionTitle}>Practice Story</Text>
              </View>

              {storyLoading ? (
                <View style={styles.storyLoading}>
                  <ActivityIndicator size="small" color={COLORS.accent} />
                  <Text style={styles.storyLoadingText}>
                    Generating story...
                  </Text>
                </View>
              ) : story ? (
                <>
                  <View style={styles.storyCard}>
                    <Text style={styles.storyText}>{story.story}</Text>
                    <View style={styles.storyDivider} />
                    <Text style={styles.storyTranslationLabel}>English</Text>
                    <Text style={styles.storyTranslation}>
                      {story.translation}
                    </Text>
                    <View style={styles.storyActions}>
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => speak(story.story)}
                      >
                        <Text style={styles.actionIcon}>🔊</Text>
                        <Text style={styles.actionText}>Listen</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionBtn, styles.saveBtn]}
                        onPress={handleSaveStory}
                      >
                        <Text style={styles.actionIcon}>📌</Text>
                        <Text style={styles.actionText}>Save</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Line-by-line breakdown */}
                  <View style={styles.lineByLineHeader}>
                    <Text style={styles.lineByLineTitle}>Line by Line</Text>
                  </View>
                  <StoryLineByLine
                    story={story.story}
                    translation={story.translation}
                    speechLang={language.speechLang}
                  />
                </>
              ) : null}
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
  },
  dismissArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.overlay,
    gap: SPACING.md,
  },
  loadingText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "600",
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
    maxHeight: "75%",
    flexShrink: 1,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.textMuted,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xl,
    fontWeight: "700",
    marginBottom: SPACING.md,
  },
  scroll: { flexGrow: 0 },
  photoContainer: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: BORDER_RADIUS.lg,
    overflow: "hidden",
    marginBottom: SPACING.md,
    position: "relative",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  labelChip: {
    position: "absolute",
    backgroundColor: "rgba(0,0,0,0.68)",
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    alignItems: "center",
    minWidth: 60,
  },
  labelTranslated: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.sm,
    fontWeight: "700",
  },
  labelOriginal: {
    color: "rgba(255,255,255,0.7)",
    fontSize: FONT_SIZES.xs,
  },
  card: {
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardHeader: {
    flexDirection: "row",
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
  english: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    marginBottom: 2,
  },
  translated: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.xxl,
    fontWeight: "700",
    marginBottom: SPACING.xs,
  },
  description: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.md,
  },
  actions: {
    flexDirection: "row",
    gap: SPACING.sm,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    gap: SPACING.xs,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
  },
  actionIcon: { fontSize: FONT_SIZES.md },
  actionText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  storySection: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  storySectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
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
  storySectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
  storyLoading: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  storyLoadingText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
  },
  storyCard: {
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
  storyText: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.md,
    lineHeight: 24,
    marginBottom: SPACING.md,
  },
  storyDivider: {
    height: 1,
    backgroundColor: COLORS.surface,
    marginBottom: SPACING.sm,
  },
  storyTranslationLabel: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.xs,
    fontWeight: "600",
    textTransform: "uppercase",
    marginBottom: SPACING.xs,
  },
  storyTranslation: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  storyActions: {
    flexDirection: "row",
    gap: SPACING.sm,
  },
  lineByLineHeader: {
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  lineByLineTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: "700",
  },
});
