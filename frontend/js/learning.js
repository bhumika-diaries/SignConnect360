
import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// SIGNCONNECT 360 — LEARNING PLATFORM

const filterButtons = document.querySelectorAll(".filter-btn");
const courseCards = document.querySelectorAll(".course-card");

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {

        // Remove active state from all buttons
        filterButtons.forEach((btn) => {
            btn.classList.remove("active");
        });

        // Activate selected button
        button.classList.add("active");

        const selectedFilter = button.textContent
            .trim()
            .toUpperCase();

        // Filter courses
        courseCards.forEach((card) => {
            const courseLevel = card
                .querySelector(".course-card-info > span")
                .textContent
                .trim()
                .split("·")[0]
                .trim()
                .toUpperCase();

            if (
                selectedFilter === "ALL" ||
                courseLevel === selectedFilter
            ) {
                card.style.display = "block";
            } else {
                card.style.display = "none";
            }
        });

    });
});

// =========================================
// CONTINUE LEARNING — FIREBASE
// =========================================

const continueLearningBtn = document.getElementById("continueLearningBtn");

onAuthStateChanged(auth, async (user) => {

    if (!continueLearningBtn) return;

    // Default destination for a new or logged-out learner
    continueLearningBtn.href = "lesson.html";
    continueLearningBtn.textContent = "START LEARNING ↗";

    if (!user) return;

    try {
        const userRef = doc(db, "users", user.uid);
        const userSnapshot = await getDoc(userRef);

        if (!userSnapshot.exists()) return;

        const userData = userSnapshot.data();

        const lastLesson =
            userData.learningProgress?.islFundamentals?.lastVisitedLesson;

        if (lastLesson && lastLesson.lessonId === "lesson01") {
            continueLearningBtn.href = "lesson.html";
            continueLearningBtn.textContent = "RESUME LEARNING ↗";
        }

    } catch (error) {
        console.error("Continue Learning error:", error);
    }

});