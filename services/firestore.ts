import firestore from "@react-native-firebase/firestore";
import { SavedWord, SavedStory } from "./storage";
import { Language } from "../constants/languages";
import { getCurrentUser } from "./auth";

function userDoc() {
  const user = getCurrentUser();
  if (!user) throw new Error("Not authenticated");
  return firestore().collection("users").doc(user.uid);
}

// --- User Document ---

export async function createUserDocument(user: {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}): Promise<void> {
  const ref = firestore().collection("users").doc(user.uid);
  const doc = await ref.get();
  if (!doc.exists) {
    await ref.set({
      displayName: user.displayName ?? "",
      email: user.email ?? "",
      photoURL: user.photoURL ?? null,
      preferredLanguage: null,
      createdAt: firestore.FieldValue.serverTimestamp(),
      updatedAt: firestore.FieldValue.serverTimestamp(),
      stats: {
        totalWordsLearned: 0,
        totalStoriesRead: 0,
        quizzesTaken: 0,
        quizCorrectAnswers: 0,
        quizTotalAnswers: 0,
        storiesUsed: 0,
        currentStreak: 0,
        lastActiveDate: new Date().toISOString().split("T")[0],
      },
    });
  }
}

// --- Words ---

export async function syncWordToCloud(word: SavedWord): Promise<void> {
  await userDoc().collection("words").doc(word.id).set({
    ...word,
    syncedAt: firestore.FieldValue.serverTimestamp(),
  });
}

export async function removeWordFromCloud(id: string): Promise<void> {
  await userDoc().collection("words").doc(id).delete();
}

export async function getCloudWordBook(): Promise<SavedWord[]> {
  const snapshot = await userDoc()
    .collection("words")
    .orderBy("savedAt", "desc")
    .get();
  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as SavedWord
  );
}

// --- Stories ---

export async function syncStoryToCloud(story: SavedStory): Promise<void> {
  await userDoc().collection("stories").doc(story.id).set({
    ...story,
    syncedAt: firestore.FieldValue.serverTimestamp(),
  });
}

export async function removeStoryFromCloud(id: string): Promise<void> {
  await userDoc().collection("stories").doc(id).delete();
}

export async function getCloudStoryBook(): Promise<SavedStory[]> {
  const snapshot = await userDoc()
    .collection("stories")
    .orderBy("savedAt", "desc")
    .get();
  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }) as SavedStory
  );
}

// --- Language Preference ---

export async function syncLanguageToCloud(
  language: Language
): Promise<void> {
  await userDoc().update({
    preferredLanguage: language,
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
}

// --- Bulk upload for migration ---

export async function uploadAllLocalData(
  words: SavedWord[],
  stories: SavedStory[],
  language: Language | null
): Promise<void> {
  const uDoc = userDoc();

  // Firestore batches are limited to 500 ops, split if needed
  const items: Array<{ ref: FirebaseFirestoreTypes.DocumentReference; data: any }> = [];

  words.forEach((word) => {
    items.push({
      ref: uDoc.collection("words").doc(word.id),
      data: { ...word, syncedAt: firestore.FieldValue.serverTimestamp() },
    });
  });

  stories.forEach((story) => {
    items.push({
      ref: uDoc.collection("stories").doc(story.id),
      data: { ...story, syncedAt: firestore.FieldValue.serverTimestamp() },
    });
  });

  // Process in batches of 450 (leaving room for the language update)
  for (let i = 0; i < items.length; i += 450) {
    const batch = firestore().batch();
    const chunk = items.slice(i, i + 450);
    chunk.forEach(({ ref, data }) => batch.set(ref, data));
    await batch.commit();
  }

  if (language) {
    await uDoc.update({
      preferredLanguage: language,
      updatedAt: firestore.FieldValue.serverTimestamp(),
    });
  }
}

// Re-import the type for the batch helper
import { FirebaseFirestoreTypes } from "@react-native-firebase/firestore";
