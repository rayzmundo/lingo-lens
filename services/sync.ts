import AsyncStorage from "@react-native-async-storage/async-storage";
import { getCurrentUser } from "./auth";
import * as local from "./storage";
import * as cloud from "./firestore";

const SYNC_STATUS_KEY = "lingolens_sync_status";

interface SyncStatus {
  lastSyncedAt: number;
  hasMigratedLocalData: boolean;
}

// --- Offline-first save operations ---

export async function saveWordSynced(word: local.SavedWord): Promise<void> {
  await local.saveWord(word);

  if (getCurrentUser()) {
    try {
      await cloud.syncWordToCloud(word);
    } catch (e) {
      console.warn("[Sync] Failed to sync word to cloud:", e);
    }
  }
}

export async function removeWordSynced(id: string): Promise<void> {
  await local.removeWord(id);

  if (getCurrentUser()) {
    try {
      await cloud.removeWordFromCloud(id);
    } catch (e) {
      console.warn("[Sync] Failed to remove word from cloud:", e);
    }
  }
}

export async function saveStorySynced(story: local.SavedStory): Promise<void> {
  await local.saveStory(story);

  if (getCurrentUser()) {
    try {
      await cloud.syncStoryToCloud(story);
    } catch (e) {
      console.warn("[Sync] Failed to sync story to cloud:", e);
    }
  }
}

export async function removeStorySynced(id: string): Promise<void> {
  await local.removeStory(id);

  if (getCurrentUser()) {
    try {
      await cloud.removeStoryFromCloud(id);
    } catch (e) {
      console.warn("[Sync] Failed to remove story from cloud:", e);
    }
  }
}

// --- Initial migration on first sign-in ---

export async function migrateLocalDataToCloud(): Promise<void> {
  const status = await getSyncStatus();
  if (status.hasMigratedLocalData) return;

  const localWords = await local.getWordBook();
  const localStories = await local.getStoryBook();
  const localLanguage = await local.getSelectedLanguage();

  if (localWords.length > 0 || localStories.length > 0) {
    await cloud.uploadAllLocalData(localWords, localStories, localLanguage);
  }

  await setSyncStatus({ ...status, hasMigratedLocalData: true });
}

// --- Full sync (pull cloud data to local) ---

export async function pullCloudDataToLocal(): Promise<void> {
  if (!getCurrentUser()) return;

  const cloudWords = await cloud.getCloudWordBook();
  const cloudStories = await cloud.getCloudStoryBook();
  const localWords = await local.getWordBook();
  const localStories = await local.getStoryBook();

  const mergedWords = mergeById(localWords, cloudWords);
  const mergedStories = mergeById(localStories, cloudStories);

  await AsyncStorage.setItem("lingolens_wordbook", JSON.stringify(mergedWords));
  await AsyncStorage.setItem(
    "lingolens_storybook",
    JSON.stringify(mergedStories)
  );

  await setSyncStatus({ lastSyncedAt: Date.now(), hasMigratedLocalData: true });
}

function mergeById<T extends { id: string; savedAt: number }>(
  localItems: T[],
  cloudItems: T[]
): T[] {
  const map = new Map<string, T>();
  localItems.forEach((item) => map.set(item.id, item));
  cloudItems.forEach((item) => {
    const existing = map.get(item.id);
    if (!existing || item.savedAt >= existing.savedAt) {
      map.set(item.id, item);
    }
  });
  return Array.from(map.values()).sort((a, b) => b.savedAt - a.savedAt);
}

async function getSyncStatus(): Promise<SyncStatus> {
  const json = await AsyncStorage.getItem(SYNC_STATUS_KEY);
  return json
    ? JSON.parse(json)
    : { lastSyncedAt: 0, hasMigratedLocalData: false };
}

async function setSyncStatus(status: SyncStatus): Promise<void> {
  await AsyncStorage.setItem(SYNC_STATUS_KEY, JSON.stringify(status));
}
