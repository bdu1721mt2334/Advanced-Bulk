import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCoQDZzF5jrTLKUR_zfXYfSc4Y5DjeolY0",
  authDomain: "advbulkmail.firebaseapp.com",
  projectId: "advbulkmail",
  storageBucket: "advbulkmail.firebasestorage.app",
  messagingSenderId: "603371841534",
  appId: "1:603371841534:web:30a89f84c291ce39a4c2af",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account",
});

export const db = getFirestore(app);

export default app;