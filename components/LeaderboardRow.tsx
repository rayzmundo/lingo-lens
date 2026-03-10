import React from "react";
import { View, Text, StyleSheet } from "react-native";
import ProfileAvatar from "./ProfileAvatar";
import { LeaderboardEntry } from "../services/social";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

interface Props {
  entry: LeaderboardEntry;
  rank: number;
  isCurrentUser: boolean;
}

const RANK_MEDALS = ["", "1st", "2nd", "3rd"];

export default function LeaderboardRow({ entry, rank, isCurrentUser }: Props) {
  const medal = rank <= 3 ? ["", "🥇", "🥈", "🥉"][rank] : null;

  return (
    <View
      style={[styles.row, isCurrentUser && styles.currentUserRow]}
    >
      <Text style={styles.rank}>{medal ?? `#${rank}`}</Text>
      <ProfileAvatar
        photoURL={entry.photoURL}
        displayName={entry.displayName || "User"}
        size={36}
      />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {entry.displayName || "Anonymous"}
        </Text>
      </View>
      <Text style={styles.score}>{entry.quizScore}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  currentUserRow: {
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  rank: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    fontWeight: "700",
    width: 36,
    textAlign: "center",
  },
  info: {
    flex: 1,
  },
  name: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
  },
  score: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
});
