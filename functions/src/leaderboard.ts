import { onDocumentWritten } from "firebase-functions/v2/firestore";
import * as admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

export const updateLeaderboard = onDocumentWritten(
  "users/{userId}",
  async (event) => {
    const userId = event.params.userId;
    const data = event.data?.after.data();
    if (!data?.stats) return;

    const { stats } = data;
    const quizScore =
      stats.quizTotalAnswers > 0
        ? Math.round((stats.quizCorrectAnswers / stats.quizTotalAnswers) * 100)
        : 0;

    await admin
      .firestore()
      .collection("leaderboard")
      .doc(userId)
      .set({
        displayName: data.displayName ?? "",
        photoURL: data.photoURL ?? null,
        quizScore,
        totalWordsLearned: stats.totalWordsLearned ?? 0,
        currentStreak: stats.currentStreak ?? 0,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
  }
);
