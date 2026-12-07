
import { auth, db } from "./firebase.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const authMessage = document.getElementById("authMessage");

// SIGN UP
if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            authMessage.textContent = "Passwords do not match.";
            return;
        }

        try {
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );

            const user = userCredential.user;

            // Save user profile in Firestore
            await setDoc(doc(db, "users", user.uid), {
                fullName: fullName,
                email: user.email,
                createdAt: serverTimestamp(),
                learningProgress: {}
            });

            authMessage.textContent =
                `Welcome to SignConnect 360, ${fullName}! Your account has been created.`;

            signupForm.reset();

        } catch (error) {
            console.error("Signup error:", error);
            authMessage.textContent =
                "Something went wrong: " + error.message;
        }
    });
}

// LOG IN
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {
            await signInWithEmailAndPassword(auth, email, password);

            authMessage.textContent = "Login successful! Welcome back.";

            loginForm.reset();

        } catch (error) {
            console.error("Login error:", error);
            authMessage.textContent = error.message;
        }
    });
}

// LOG OUT
export async function logoutUser() {
    try {
        await signOut(auth);
        window.location.href = "login.html";

    } catch (error) {
        console.error("Logout error:", error);
    }
}
