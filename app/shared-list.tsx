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
import {
  getPublicSharedLists,
  getSharedListWords,
  SharedList,
  SharedListWord,
} from "../services/social";
import { saveWordSynced } from "../services/sync";
import { SavedWord } from "../services/storage";
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from "../constants/theme";

export default function SharedListScreen() {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [lists, setLists] = useState<SharedList[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadLists();
    }, [])
  );

  const loadLists = async () => {
    setLoading(true);
    try {
      const data = await getPublicSharedLists();
      setLists(data);
    } catch (e) {
      console.warn("[SharedList] Failed to load:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async (list: SharedList) => {
    setImporting(list.id);
    try {
      const words = await getSharedListWords(list.id);
      for (const w of words) {
        const word: SavedWord = {
          id: `${w.english}-${list.languageCode}-${Date.now()}-${Math.random()}`,
          english: w.english,
          translated: w.translated,
          languageCode: list.languageCode,
          languageName: list.languageName,
          category: w.category,
          savedAt: Date.now(),
        };
        await saveWordSynced(word);
      }
    } catch (e) {
      console.warn("[SharedList] Import failed:", e);
    } finally {
      setImporting(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Shared Lists</Text>
        <View style={{ width: 50 }} />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : lists.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyTitle}>No shared lists yet</Text>
          <Text style={styles.emptyText}>
            Shared word lists from the community will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={lists}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.wordCount}>
                  {item.wordCount} words
                </Text>
              </View>
              <Text style={styles.cardMeta}>
                by {item.ownerName} · {item.languageName}
              </Text>
              <TouchableOpacity
                style={styles.importBtn}
                onPress={() => handleImport(item)}
                disabled={importing === item.id}
              >
                {importing === item.id ? (
                  <ActivityIndicator size="small" color={COLORS.text} />
                ) : (
                  <Text style={styles.importBtnText}>Import to WordBook</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.xs,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: "700",
    flex: 1,
  },
  wordCount: {
    color: COLORS.accent,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
  },
  cardMeta: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZES.sm,
    marginBottom: SPACING.md,
  },
  importBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: "center",
  },
  importBtnText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
    fontWeight: "600",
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
});
