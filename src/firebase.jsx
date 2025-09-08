// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from 'firebase/auth'
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCepT9ZrNTZh2-SIDQQr0rxXqmn8YzuuyQ",
  authDomain: "react-instagram-clone-61ff9.firebaseapp.com",
  projectId: "react-instagram-clone-61ff9",
  storageBucket: "react-instagram-clone-61ff9.firebasestorage.app",
  messagingSenderId: "1003758827380",
  appId: "1:1003758827380:web:085ec9d6d230318c95de21",
  measurementId: "G-PKWPK2XSGW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const db = getFirestore();
const auth = getAuth();

export {auth};

export default db;