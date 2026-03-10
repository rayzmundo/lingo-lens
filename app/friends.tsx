import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../contexts/AuthContext";
import { FriendItem, FriendRequestItem } from "../components/FriendCard";
import {
  getFriends,
  getPendingRequests,
  respondToFriendRequest,
  Friend,
  FriendRequest,
} from "../services/social";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

export default function FriendsScreen() {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (isSignedIn) {
        loadFriends();
      }
    }, [isSignedIn])
  );

  const loadFriends = async () => {
    try {
      const [f, r] = await Promise.all([getFriends(), getPendingRequests()]);
      setFriends(f);
      setRequests(r);
    } catch (e) {
      console.warn("[Friends] Failed to load:", e);
    }
  };

  const handleAccept = async (requesterId: string) => {
    try {
      await respondToFriendRequest(requesterId, true);
      loadFriends();
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Failed to accept request");
    }
  };

  const handleDecline = async (requesterId: string) => {
    try {
      await respondToFriendRequest(requesterId, false);
      loadFriends();
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Failed to decline request");
    }
  };

  if (!isSignedIn) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backBtn}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Friends</Text>
          <View style={{ width: 50 }} />
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>👥</Text>
          <Text style={styles.emptyTitle}>Sign in required</Text>
          <Text style={styles.emptyText}>
            Sign in to add friends and share word lists.
          </Text>
          <TouchableOpacity
            style={styles.signInBtn}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={styles.signInBtnText}>Sign In</Text>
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
        <Text style={styles.title}>Friends</Text>
        <View style={{ width: 50 }} />
      </View>

      <FlatList
        data={[]}
        renderItem={null}
        ListHeaderComponent={
          <>
            {/* Pending requests */}
            {requests.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Pending Requests ({requests.length})
                </Text>
                {requests.map((req) => (
                  <FriendRequestItem
                    key={req.requesterId}
                    displayName={req.displayName}
                    photoURL={req.photoURL}
                    onAccept={() => handleAccept(req.requesterId)}
                    onDecline={() => handleDecline(req.requesterId)}
                  />
                ))}
              </View>
            )}

            {/* Friends list */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Friends ({friends.length})
              </Text>
              {friends.length === 0 ? (
                <Text style={styles.noFriendsText}>
                  No friends yet. Share your user ID to connect with others!
                </Text>
              ) : (
                friends.map((friend) => (
                  <FriendItem
                    key={friend.userId}
                    displayName={friend.displayName}
                    photoURL={friend.photoURL}
                  />
                ))
              )}
            </View>
          </>
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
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
  list: {
    padding: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
    marginBottom: SPACING.md,
  },
  noFriendsText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.md,
    lineHeight: 22,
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
  signInBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  signInBtnText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
  },
});
