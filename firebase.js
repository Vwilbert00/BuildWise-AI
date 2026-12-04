import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  doc,
  getFirestore,
  runTransaction,
  serverTimestamp,
  Timestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import * as localConfig from "./firebase-config.local.js";

const firebaseConfig = localConfig.firebaseConfig ?? localConfig.default;
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export async function saveUserProfile(user) {
  const profile = doc(db, "users", user.uid);

  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(profile);
    const lastLogin = serverTimestamp();

    if (snapshot.exists()) {
      transaction.update(profile, { lastLogin });
      return;
    }

    transaction.set(profile, {
      uid: user.uid,
      email: user.email,
      createdAt: Timestamp.fromDate(new Date(user.metadata.creationTime)),
      lastLogin
    });
  });
}

export {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
