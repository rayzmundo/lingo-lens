"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.respondToFriendRequest = exports.sendFriendRequest = void 0;
const https_1 = require("firebase-functions/v2/https");
const admin = __importStar(require("firebase-admin"));
if (!admin.apps.length) {
    admin.initializeApp();
}
const db = admin.firestore();
exports.sendFriendRequest = (0, https_1.onCall)(async (request) => {
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Must be authenticated");
    }
    const { targetUserId } = request.data;
    if (!targetUserId || typeof targetUserId !== "string") {
        throw new https_1.HttpsError("invalid-argument", "targetUserId is required");
    }
    const senderId = request.auth.uid;
    if (senderId === targetUserId) {
        throw new https_1.HttpsError("invalid-argument", "Cannot send request to yourself");
    }
    // Get sender's profile
    const senderDoc = await db.collection("users").doc(senderId).get();
    if (!senderDoc.exists) {
        throw new https_1.HttpsError("not-found", "Sender profile not found");
    }
    const senderData = senderDoc.data();
    // Check target exists
    const targetDoc = await db.collection("users").doc(targetUserId).get();
    if (!targetDoc.exists) {
        throw new https_1.HttpsError("not-found", "User not found");
    }
    // Check if already friends or pending
    const existingFriend = await db
        .collection("users")
        .doc(senderId)
        .collection("friends")
        .doc(targetUserId)
        .get();
    if (existingFriend.exists) {
        throw new https_1.HttpsError("already-exists", "Friend request already exists");
    }
    const batch = db.batch();
    // Add pending friend on sender side
    batch.set(db
        .collection("users")
        .doc(senderId)
        .collection("friends")
        .doc(targetUserId), {
        status: "pending",
        displayName: targetDoc.data()?.displayName ?? "",
        photoURL: targetDoc.data()?.photoURL ?? null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    // Add friend request on target side
    batch.set(db
        .collection("users")
        .doc(targetUserId)
        .collection("friendRequests")
        .doc(senderId), {
        displayName: senderData.displayName ?? "",
        photoURL: senderData.photoURL ?? null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    await batch.commit();
    return { success: true };
});
exports.respondToFriendRequest = (0, https_1.onCall)(async (request) => {
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Must be authenticated");
    }
    const { requesterId, accept } = request.data;
    if (!requesterId || typeof accept !== "boolean") {
        throw new https_1.HttpsError("invalid-argument", "requesterId and accept are required");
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
        throw new https_1.HttpsError("not-found", "Friend request not found");
    }
    const batch = db.batch();
    // Remove the friend request
    batch.delete(db
        .collection("users")
        .doc(userId)
        .collection("friendRequests")
        .doc(requesterId));
    if (accept) {
        // Get both profiles for denormalization
        const userDoc = await db.collection("users").doc(userId).get();
        const requesterDoc = await db.collection("users").doc(requesterId).get();
        // Update sender's friend status to accepted
        batch.set(db.collection("users").doc(requesterId).collection("friends").doc(userId), {
            status: "accepted",
            displayName: userDoc.data()?.displayName ?? "",
            photoURL: userDoc.data()?.photoURL ?? null,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        // Add accepted friend on receiver side
        batch.set(db.collection("users").doc(userId).collection("friends").doc(requesterId), {
            status: "accepted",
            displayName: requesterDoc.data()?.displayName ?? "",
            photoURL: requesterDoc.data()?.photoURL ?? null,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
    }
    else {
        // Remove the pending friend entry on requester side
        batch.delete(db.collection("users").doc(requesterId).collection("friends").doc(userId));
    }
    await batch.commit();
    return { success: true };
});
//# sourceMappingURL=friends.js.map