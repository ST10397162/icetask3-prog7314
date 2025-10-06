import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAC0tuY7Dhn5kb6m1vAZWP0IWZ5LPYh5SM",
  authDomain: "weatherapp-34773.firebaseapp.com",
  projectId: "weatherapp-34773",
  storageBucket: "weatherapp-34773.firebasestorage.app",
  messagingSenderId: "815363616791",
  appId: "1:815363616791:web:0e01c2361613df4b692c52",
  measurementId: "G-74PMFBDV5L"
};

const app = initializeApp(firebaseConfig);

// Authentication exports
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
