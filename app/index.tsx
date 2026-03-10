import React, { useRef, useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import LanguageSelector from "../components/LanguageSelector";
import ResultOverlay from "../components/ResultOverlay";
import { Language, DEFAULT_LANGUAGE } from "../constants/languages";
import { identifyObjects, IdentifiedObject } from "../services/vision";
import { translateWords, TranslationResult } from "../services/translation";
import {
  getSelectedLanguage,
  saveSelectedLanguage,
  hasStoriesRemaining,
  incrementStoriesUsed,
  getStoriesUsed,
  getFreeStoryLimit,
} from "../services/storage";
import { generateStory, StoryResult } from "../services/story";
import { checkUnlockedStories } from "../services/purchases";
import Paywall from "../components/Paywall";
import { useAuth } from "../contexts/AuthContext";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

export default function CameraScreen() {
  const router = useRouter();
  const { user, isSignedIn } = useAuth();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [loading, setLoading] = useState(false);
  const [objects, setObjects] = useState<IdentifiedObject[]>([]);
  const [translations, setTranslations] = useState<TranslationResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [story, setStory] = useState<StoryResult | null>(null);
  const [storyLoading, setStoryLoading] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [storiesUnlocked, setStoriesUnlocked] = useState(false);
  const [storiesUsed, setStoriesUsed] = useState(0);
  const [capturedPhotoUri, setCapturedPhotoUri] = useState<string | null>(null);

  useEffect(() => {
    getSelectedLanguage().then((lang) => {
      if (lang) setLanguage(lang);
    });
    getStoriesUsed().then(setStoriesUsed);
    checkUnlockedStories().then(setStoriesUnlocked);
  }, []);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    saveSelectedLanguage(lang);
  };

  const handleCapture = async () => {
    if (!cameraRef.current || loading) return;

    setLoading(true);
    setShowResults(true);
    setStory(null);
    setStoryLoading(false);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.5,
      });

      if (!photo?.base64) throw new Error("Failed to capture image");
      if (photo.uri) setCapturedPhotoUri(photo.uri);

      const identified = await identifyObjects(photo.base64);
      setObjects(identified);

      const names = identified.map((o) => o.name);
      const translated = await translateWords(names, language.code);
      setTranslations(translated);

      // Check if user can generate a story
      const canGenerate = storiesUnlocked || (await hasStoriesRemaining());

      if (canGenerate) {
        setStoryLoading(true);
        generateStory(
          names,
          translated.map((t) => t.translated),
          language.name,
        )
          .then(async (result) => {
            setStory(result);
            if (!storiesUnlocked) {
              await incrementStoriesUsed();
              const used = await getStoriesUsed();
              setStoriesUsed(used);
            }
          })
          .catch((err) => console.error("Story generation error:", err))
          .finally(() => setStoryLoading(false));
      } else {
        setShowPaywall(true);
      }
    } catch (error) {
      console.error("Capture error:", error);
      setObjects([]);
      setTranslations([]);
    } finally {
      setLoading(false);
    }
  };

  const dismissResults = () => {
    setShowResults(false);
    setObjects([]);
    setTranslations([]);
    setStory(null);
    setStoryLoading(false);
    setCapturedPhotoUri(null);
  };

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionTitle}>LingoLens</Text>
        <Text style={styles.permissionText}>
          Point your camera at anything to learn its name in another language.
        </Text>
        <TouchableOpacity style={styles.grantBtn} onPress={requestPermission}>
          <Text style={styles.grantText}>Enable Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back" />

      {/* Top bar */}
      <View style={styles.topBar}>
        <LanguageSelector
          selected={language}
          onSelect={handleLanguageChange}
        />
        <TouchableOpacity
          style={styles.profileBtn}
          onPress={() =>
            isSignedIn ? router.push("/profile") : router.push("/(auth)/login")
          }
        >
          <Text style={styles.profileBtnText}>
            {isSignedIn ? (user?.displayName?.[0]?.toUpperCase() ?? "U") : "Sign In"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Bottom controls */}
      {!showResults && (
        <View style={styles.bottomBar}>
          <View style={styles.navRow}>
            <TouchableOpacity
              style={styles.navBtn}
              onPress={() => router.push("/wordbook")}
            >
              <Text style={styles.navIcon}>📚</Text>
              <Text style={styles.navLabel}>WordBook</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navBtn}
              onPress={() => router.push("/stories")}
            >
              <Text style={styles.navIcon}>📖</Text>
              <Text style={styles.navLabel}>Stories</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.captureBtn}
              onPress={handleCapture}
            >
              <View style={styles.captureInner}>
                <Text style={styles.captureIcon}>🔍</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navBtn}
              onPress={() => router.push("/quiz")}
            >
              <Text style={styles.navIcon}>🧠</Text>
              <Text style={styles.navLabel}>Quiz</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.navBtn}
              onPress={() => router.push("/leaderboard")}
            >
              <Text style={styles.navIcon}>🏆</Text>
              <Text style={styles.navLabel}>Ranks</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.hint}>
            {storiesUnlocked
              ? "Tap to identify objects"
              : `Tap to identify objects \u00B7 ${getFreeStoryLimit() - storiesUsed} stories left`}
          </Text>
        </View>
      )}

      {/* Results overlay */}
      {showResults && (
        <ResultOverlay
          objects={objects}
          translations={translations}
          language={language}
          loading={loading}
          story={story}
          storyLoading={storyLoading}
          onDismiss={dismissResults}
          photoUri={capturedPhotoUri}
        />
      )}

      {/* Paywall */}
      {showPaywall && (
        <Paywall
          onDismiss={() => setShowPaywall(false)}
          onPurchased={() => {
            setShowPaywall(false);
            setStoriesUnlocked(true);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  camera: { ...StyleSheet.absoluteFillObject },
  topBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 60,
    paddingHorizontal: SPACING.lg,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  profileBtn: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.surfaceLight,
  },
  profileBtnText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    alignItems: "center",
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  navBtn: {
    alignItems: "center",
    gap: 4,
  },
  navIcon: { fontSize: 28 },
  navLabel: {
    color: COLORS.text,
    fontSize: FONT_SIZES.xs,
    fontWeight: "600",
  },
  captureBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  captureInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  captureIcon: { fontSize: 28 },
  hint: {
    color: "rgba(255,255,255,0.7)",
    fontSize: FONT_SIZES.sm,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.xl,
  },
  permissionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.hero,
    fontWeight: "800",
    marginBottom: SPACING.md,
  },
  permissionText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.lg,
    textAlign: "center",
    marginBottom: SPACING.xl,
    lineHeight: 28,
  },
  grantBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  grantText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
});
