import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../contexts/AuthContext";
import LeaderboardRow from "../components/LeaderboardRow";
import {
  getLeaderboard,
  getUserRank,
  LeaderboardEntry,
} from "../services/social";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

type SortKey = "quizScore" | "totalWordsLearned" | "currentStreak";

const TABS: { key: SortKey; label: string }[] = [
  { key: "quizScore", label: "Quiz" },
  { key: "totalWordsLearned", label: "Words" },
  { key: "currentStreak", label: "Streak" },
];

export default function LeaderboardScreen() {
  const router = useRouter();
  const { user, isSignedIn } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [sortBy, setSortBy] = useState<SortKey>("quizScore");
  const [loading, setLoading] = useState(true);
  const [myRank, setMyRank] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadLeaderboard(sortBy);
    }, [sortBy])
  );

  const loadLeaderboard = async (sort: SortKey) => {
    setLoading(true);
    try {
      const data = await getLeaderboard(sort);
      setEntries(data);
      if (isSignedIn) {
        const rank = await getUserRank(sort);
        setMyRank(rank);
      }
    } catch (e) {
      console.warn("[Leaderboard] Failed to load:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (key: SortKey) => {
    setSortBy(key);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Leaderboard</Text>
        <View style={{ width: 50 }} />
      </View>

      {/* Filter tabs */}
      <View style={styles.tabs}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, sortBy === tab.key && styles.activeTab]}
            onPress={() => handleTabChange(tab.key)}
          >
            <Text
              style={[
                styles.tabText,
                sortBy === tab.key && styles.activeTabText,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : entries.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🏆</Text>
          <Text style={styles.emptyTitle}>No entries yet</Text>
          <Text style={styles.emptyText}>
            Complete quizzes and save words to appear on the leaderboard!
          </Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.userId}
          renderItem={({ item, index }) => (
            <LeaderboardRow
              entry={item}
              rank={index + 1}
              isCurrentUser={item.userId === user?.uid}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Your rank sticky footer */}
      {isSignedIn && myRank && (
        <View style={styles.myRankBar}>
          <Text style={styles.myRankText}>Your Rank: #{myRank}</Text>
        </View>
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
  tabs: {
    flexDirection: "row",
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: "center",
    backgroundColor: COLORS.surface,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  activeTabText: {
    color: COLORS.text,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
  },
  myRankBar: {
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceLight,
    alignItems: "center",
    paddingBottom: SPACING.xl,
  },
  myRankText: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.md,
    fontWeight: "700",
  },
});
