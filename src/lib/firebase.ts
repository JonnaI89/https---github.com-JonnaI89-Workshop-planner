// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBwT0A8MebCHNF5Afxo7AjSsTN9dnLQRS8",
  authDomain: "workshop-planner-904a0.firebaseapp.com",
  projectId: "workshop-planner-904a0",
  storageBucket: "workshop-planner-904a0.appspot.com",
  messagingSenderId: "443936658947",
  appId: "1:443936658947:web:408a16831e8eac9e5ee036",
  measurementId: "G-J7F8JNRK2G"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
