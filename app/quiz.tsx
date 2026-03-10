import React, { useState, useCallback, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import QuizCard from "../components/QuizCard";
import { getWordBook, SavedWord } from "../services/storage";
import { useAuth } from "../contexts/AuthContext";
import { updateQuizStats } from "../services/social";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

export default function QuizScreen() {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [words, setWords] = useState<SavedWord[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [finished, setFinished] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadAndShuffle();
    }, [])
  );

  const loadAndShuffle = async () => {
    const saved = await getWordBook();
    // Shuffle
    const shuffled = [...saved].sort(() => Math.random() - 0.5);
    setWords(shuffled);
    setCurrentIndex(0);
    setScore({ correct: 0, total: 0 });
    setFinished(false);
  };

  const handleResult = (correct: boolean) => {
    const newScore = {
      correct: score.correct + (correct ? 1 : 0),
      total: score.total + 1,
    };
    setScore(newScore);

    if (currentIndex + 1 >= words.length) {
      setFinished(true);
      if (isSignedIn) {
        updateQuizStats(newScore.correct, newScore.total).catch((e) =>
          console.warn("[Quiz] Failed to sync stats:", e)
        );
      }
    } else {
      setCurrentIndex(currentIndex + 1);
    }
  };

  if (words.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Quiz</Text>
          <View style={{ width: 50 }} />
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🧠</Text>
          <Text style={styles.emptyTitle}>No words to quiz</Text>
          <Text style={styles.emptyText}>
            Save some words to your WordBook first, then come back to quiz
            yourself!
          </Text>
          <TouchableOpacity style={styles.goBtn} onPress={() => router.back()}>
            <Text style={styles.goBtnText}>Start Scanning</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (finished) {
    const pct = Math.round((score.correct / score.total) * 100);
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Results</Text>
          <View style={{ width: 50 }} />
        </View>
        <View style={styles.results}>
          <Text style={styles.resultEmoji}>
            {pct >= 80 ? "🎉" : pct >= 50 ? "👍" : "💪"}
          </Text>
          <Text style={styles.resultScore}>
            {score.correct} / {score.total}
          </Text>
          <Text style={styles.resultPct}>{pct}% correct</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadAndShuffle}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.homeBtn}
            onPress={() => router.back()}
          >
            <Text style={styles.homeText}>Back to Camera</Text>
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
        <Text style={styles.title}>Quiz</Text>
        <Text style={styles.progress}>
          {currentIndex + 1}/{words.length}
        </Text>
      </View>

      <View style={styles.scoreBar}>
        <Text style={styles.scoreText}>
          Score: {score.correct}/{score.total}
        </Text>
      </View>

      <View style={styles.cardContainer}>
        <QuizCard
          key={words[currentIndex].id}
          word={words[currentIndex]}
          onResult={handleResult}
        />
      </View>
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
  progress: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    minWidth: 50,
    textAlign: "right",
  },
  scoreBar: {
    alignItems: "center",
    paddingVertical: SPACING.sm,
  },
  scoreText: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
  cardContainer: {
    flex: 1,
    justifyContent: "center",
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
  results: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.xl,
  },
  resultEmoji: { fontSize: 80, marginBottom: SPACING.lg },
  resultScore: {
    color: COLORS.text,
    fontSize: FONT_SIZES.hero,
    fontWeight: "800",
    marginBottom: SPACING.xs,
  },
  resultPct: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.xl,
    marginBottom: SPACING.xl,
  },
  retryBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    width: "100%",
    alignItems: "center",
  },
  retryText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
  homeBtn: {
    paddingVertical: SPACING.md,
  },
  homeText: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
});
