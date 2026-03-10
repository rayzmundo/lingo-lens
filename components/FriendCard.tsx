import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import ProfileAvatar from "./ProfileAvatar";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

interface FriendProps {
  displayName: string;
  photoURL: string | null;
  onPress?: () => void;
}

interface RequestProps {
  displayName: string;
  photoURL: string | null;
  onAccept: () => void;
  onDecline: () => void;
}

export function FriendItem({ displayName, photoURL, onPress }: FriendProps) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={!onPress}>
      <ProfileAvatar
        photoURL={photoURL}
        displayName={displayName}
        size={40}
      />
      <Text style={styles.name} numberOfLines={1}>
        {displayName}
      </Text>
    </TouchableOpacity>
  );
}

export function FriendRequestItem({
  displayName,
  photoURL,
  onAccept,
  onDecline,
}: RequestProps) {
  return (
    <View style={styles.row}>
      <ProfileAvatar
        photoURL={photoURL}
        displayName={displayName}
        size={40}
      />
      <Text style={[styles.name, styles.requestName]} numberOfLines={1}>
        {displayName}
      </Text>
      <TouchableOpacity style={styles.acceptBtn} onPress={onAccept}>
        <Text style={styles.acceptText}>Accept</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.declineBtn} onPress={onDecline}>
        <Text style={styles.declineText}>Decline</Text>
      </TouchableOpacity>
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
  name: {
    color: COLORS.text,
    fontSize: FONT_SIZES.md,
    fontWeight: "600",
    flex: 1,
  },
  requestName: {
    flex: 1,
  },
  acceptBtn: {
    backgroundColor: COLORS.success,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  acceptText: {
    color: COLORS.background,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  declineBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  declineText: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
});
