import firestore from "@react-native-firebase/firestore";
import functions from "@react-native-firebase/functions";
import { getCurrentUser } from "./auth";

// --- Types ---

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  photoURL: string | null;
  quizScore: number;
  totalWordsLearned: number;
  currentStreak: number;
}

export interface Friend {
  userId: string;
  displayName: string;
  photoURL: string | null;
  status: "pending" | "accepted";
}

export interface FriendRequest {
  requesterId: string;
  displayName: string;
  photoURL: string | null;
  createdAt: number;
}

export interface SharedList {
  id: string;
  title: string;
  ownerId: string;
  ownerName: string;
  languageCode: string;
  languageName: string;
  isPublic: boolean;
  wordCount: number;
  createdAt: number;
}

export interface SharedListWord {
  english: string;
  translated: string;
  category: string;
}

// --- Leaderboard ---

export async function getLeaderboard(
  sortBy: "quizScore" | "totalWordsLearned" | "currentStreak" = "quizScore",
  limit: number = 50
): Promise<LeaderboardEntry[]> {
  const snapshot = await firestore()
    .collection("leaderboard")
    .orderBy(sortBy, "desc")
    .limit(limit)
    .get();

  return snapshot.docs.map((doc) => ({
    userId: doc.id,
    ...doc.data(),
  })) as LeaderboardEntry[];
}

export async function getUserRank(
  sortBy: "quizScore" | "totalWordsLearned" | "currentStreak" = "quizScore"
): Promise<number | null> {
  const user = getCurrentUser();
  if (!user) return null;

  const userDoc = await firestore()
    .collection("leaderboard")
    .doc(user.uid)
    .get();
  if (!userDoc.exists) return null;

  const userScore = userDoc.data()?.[sortBy] ?? 0;
  const higherCount = await firestore()
    .collection("leaderboard")
    .where(sortBy, ">", userScore)
    .count()
    .get();

  return (higherCount.data().count ?? 0) + 1;
}

// --- Quiz Stats ---

export async function updateQuizStats(
  correct: number,
  total: number
): Promise<void> {
  const user = getCurrentUser();
  if (!user) return;

  await firestore()
    .collection("users")
    .doc(user.uid)
    .update({
      "stats.quizzesTaken": firestore.FieldValue.increment(1),
      "stats.quizCorrectAnswers": firestore.FieldValue.increment(correct),
      "stats.quizTotalAnswers": firestore.FieldValue.increment(total),
      updatedAt: firestore.FieldValue.serverTimestamp(),
    });
}

// --- Friends ---

export async function sendFriendRequest(
  targetUserId: string
): Promise<void> {
  const callable = functions().httpsCallable("sendFriendRequest");
  await callable({ targetUserId });
}

export async function respondToFriendRequest(
  requesterId: string,
  accept: boolean
): Promise<void> {
  const callable = functions().httpsCallable("respondToFriendRequest");
  await callable({ requesterId, accept });
}

export async function getFriends(): Promise<Friend[]> {
  const user = getCurrentUser();
  if (!user) return [];

  const snapshot = await firestore()
    .collection("users")
    .doc(user.uid)
    .collection("friends")
    .where("status", "==", "accepted")
    .get();

  return snapshot.docs.map((doc) => ({
    userId: doc.id,
    ...doc.data(),
  })) as Friend[];
}

export async function getPendingRequests(): Promise<FriendRequest[]> {
  const user = getCurrentUser();
  if (!user) return [];

  const snapshot = await firestore()
    .collection("users")
    .doc(user.uid)
    .collection("friendRequests")
    .orderBy("createdAt", "desc")
    .get();

  return snapshot.docs.map((doc) => ({
    requesterId: doc.id,
    ...doc.data(),
  })) as FriendRequest[];
}

// --- Shared Word Lists ---

export async function createSharedList(
  title: string,
  words: SharedListWord[],
  languageCode: string,
  languageName: string,
  isPublic: boolean
): Promise<string> {
  const user = getCurrentUser();
  if (!user) throw new Error("Not authenticated");

  const listRef = await firestore().collection("sharedLists").add({
    title,
    ownerId: user.uid,
    ownerName: user.displayName ?? "Anonymous",
    languageCode,
    languageName,
    isPublic,
    allowedUsers: [user.uid],
    wordCount: words.length,
    createdAt: firestore.FieldValue.serverTimestamp(),
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });

  const batch = firestore().batch();
  words.forEach((word, i) => {
    const wordRef = listRef.collection("words").doc();
    batch.set(wordRef, {
      ...word,
      addedBy: user.uid,
      addedAt: firestore.FieldValue.serverTimestamp(),
    });
  });
  await batch.commit();

  return listRef.id;
}

export async function getPublicSharedLists(): Promise<SharedList[]> {
  const snapshot = await firestore()
    .collection("sharedLists")
    .where("isPublic", "==", true)
    .orderBy("createdAt", "desc")
    .limit(20)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toMillis?.() ?? 0,
  })) as SharedList[];
}

export async function getSharedListWords(
  listId: string
): Promise<SharedListWord[]> {
  const snapshot = await firestore()
    .collection("sharedLists")
    .doc(listId)
    .collection("words")
    .get();

  return snapshot.docs.map((doc) => doc.data()) as SharedListWord[];
}
