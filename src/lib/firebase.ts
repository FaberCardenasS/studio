// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "clinic-access-yjmrc",
  appId: "1:984583985772:web:94643ef47261a767f65649",
  storageBucket: "clinic-access-yjmrc.firebasestorage.app",
  apiKey: "AIzaSyDy3B80kFos6a3lsK0hv86Xu11_8_CNd6I",
  authDomain: "clinic-access-yjmrc.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "984583985772"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
