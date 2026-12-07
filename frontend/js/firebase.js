import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyANNBTmryJimH5fmhVgfLAhkM5dNw0BBJs",
  authDomain: "signconnect-360.firebaseapp.com",
  projectId: "signconnect-360",
  storageBucket: "signconnect-360.firebasestorage.app",
  messagingSenderId: "335559431287",
  appId: "1:335559431287:web:1fba974899566dff12a272",
  measurementId: "G-G40X2JEPJH"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);