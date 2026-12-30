import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDuUlHz1hfWtkitV8f2FmsotfBtDJfnJxU",
  authDomain: "dnr-motorworks-booking-51a80.firebaseapp.com",
  projectId: "dnr-motorworks-booking-51a80",
  storageBucket: "dnr-motorworks-booking-51a80.firebasestorage.app",
  messagingSenderId: "826510465727",
  appId: "1:826510465727:web:2cfdff4b0c024d1ec5040a",
  measurementId: "G-SHGCQNGCRP"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
