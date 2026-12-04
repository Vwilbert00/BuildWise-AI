import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import * as localConfig from "./firebase-config.local.js";

const firebaseConfig = localConfig.firebaseConfig ?? localConfig.default;
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
