import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

export const sendFriendRequest = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Must be authenticated");
  }

  const { targetUserId } = request.data;
  if (!targetUserId || typeof targetUserId !== "string") {
    throw new HttpsError("invalid-argument", "targetUserId is required");
  }

  const senderId = request.auth.uid;
  if (senderId === targetUserId) {
    throw new HttpsError("invalid-argument", "Cannot send request to yourself");
  }

  // Get sender's profile
  const senderDoc = await db.collection("users").doc(senderId).get();
  if (!senderDoc.exists) {
    throw new HttpsError("not-found", "Sender profile not found");
  }
  const senderData = senderDoc.data()!;

  // Check target exists
  const targetDoc = await db.collection("users").doc(targetUserId).get();
  if (!targetDoc.exists) {
    throw new HttpsError("not-found", "User not found");
  }

  // Check if already friends or pending
  const existingFriend = await db
    .collection("users")
    .doc(senderId)
    .collection("friends")
    .doc(targetUserId)
    .get();
  if (existingFriend.exists) {
    throw new HttpsError("already-exists", "Friend request already exists");
  }

  const batch = db.batch();

  // Add pending friend on sender side
  batch.set(
    db
      .collection("users")
      .doc(senderId)
      .collection("friends")
      .doc(targetUserId),
    {
      status: "pending",
      displayName: targetDoc.data()?.displayName ?? "",
      photoURL: targetDoc.data()?.photoURL ?? null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    },
  );

  // Add friend request on target side
  batch.set(
    db
      .collection("users")
      .doc(targetUserId)
      .collection("friendRequests")
      .doc(senderId),
    {
      displayName: senderData.displayName ?? "",
      photoURL: senderData.photoURL ?? null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    },
  );

  await batch.commit();
  return { success: true };
});

export const respondToFriendRequest = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Must be authenticated");
  }

  const { requesterId, accept } = request.data;
  if (!requesterId || typeof accept !== "boolean") {
    throw new HttpsError(
      "invalid-argument",
      "requesterId and accept are required",
    );
  }

  const userId = request.auth.uid;

  // Verify the request exists
  const requestDoc = await db
    .collection("users")
    .doc(userId)
    .collection("friendRequests")
    .doc(requesterId)
    .get();
  if (!requestDoc.exists) {
    throw new HttpsError("not-found", "Friend request not found");
  }

  const batch = db.batch();

  // Remove the friend request
  batch.delete(
    db
      .collection("users")
      .doc(userId)
      .collection("friendRequests")
      .doc(requesterId),
  );

  if (accept) {
    // Get both profiles for denormalization
    const userDoc = await db.collection("users").doc(userId).get();
    const requesterDoc = await db.collection("users").doc(requesterId).get();

    // Update sender's friend status to accepted
    batch.set(
      db.collection("users").doc(requesterId).collection("friends").doc(userId),
      {
        status: "accepted",
        displayName: userDoc.data()?.displayName ?? "",
        photoURL: userDoc.data()?.photoURL ?? null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    );

    // Add accepted friend on receiver side
    batch.set(
      db.collection("users").doc(userId).collection("friends").doc(requesterId),
      {
        status: "accepted",
        displayName: requesterDoc.data()?.displayName ?? "",
        photoURL: requesterDoc.data()?.photoURL ?? null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    );
  } else {
    // Remove the pending friend entry on requester side
    batch.delete(
      db.collection("users").doc(requesterId).collection("friends").doc(userId),
    );
  }

  await batch.commit();
  return { success: true };
});
