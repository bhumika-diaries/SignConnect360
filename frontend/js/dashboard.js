
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const userName = document.getElementById("userName");
const logoutButton = document.getElementById("logoutButton");
const dashboardMessage = document.getElementById("dashboardMessage");

// CHECK LOGIN STATUS
onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    try {
        // Get the user's Firestore profile
        const userRef = doc(db, "users", user.uid);
        const userSnapshot = await getDoc(userRef);

        if (userSnapshot.exists()) {
            const userData = userSnapshot.data();

            userName.textContent = userData.fullName || "Learner";
        } else {
            userName.textContent = "Learner";
        }

    } catch (error) {
        console.error("Dashboard error:", error);
        dashboardMessage.textContent =
            "Unable to load your profile. Please try again.";
    }
});

// LOG OUT
logoutButton.addEventListener("click", async () => {

    try {
        await signOut(auth);
        window.location.href = "login.html";

    } catch (error) {
        console.error("Logout error:", error);
        dashboardMessage.textContent = "Unable to log out.";
    }

});
