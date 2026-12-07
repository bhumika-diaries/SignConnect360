import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// =========================================
// COURSE PROGRESS TRACKING
// =========================================

const courseId = "islFundamentals";
const totalLessons = 10;

const percentageElement =
    document.getElementById("coursePercentage");

const progressFill =
    document.getElementById("courseProgressFill");

const completedLessonsElement =
    document.getElementById("completedLessons");

function updateCourseProgress(completedCount) {

    const percentage = Math.round(
        (completedCount / totalLessons) * 100
    );

    percentageElement.textContent = `${percentage}%`;
    progressFill.style.width = `${percentage}%`;

    completedLessonsElement.textContent =
        `${completedCount} OF ${totalLessons} LESSONS COMPLETED`;
}

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        updateCourseProgress(0);
        return;
    }

    try {
        const userRef = doc(db, "users", user.uid);
        const userSnapshot = await getDoc(userRef);

        if (!userSnapshot.exists()) {
            updateCourseProgress(0);
            return;
        }

        const userData = userSnapshot.data();
        console.log("FIRESTORE LEARNING PROGRESS:", userData.learningProgress);

        const courseProgress =
            userData.learningProgress?.[courseId] || {};

        const completedCount = Object.entries(courseProgress)
            .filter(([key, value]) =>
                key !== "lastVisitedLesson" &&
                value?.completed === true
            ).length;

        updateCourseProgress(completedCount);

    } catch (error) {
        console.error("Course progress error:", error);
    }

});

// =========================================
// CLICKABLE MODULE CARDS
// =========================================

document.querySelectorAll(".module-card[data-module-url]").forEach(card => {

    card.addEventListener("click", (event) => {

        // Keep the existing OPEN link working normally
        if (event.target.closest("a")) return;

        window.location.href = card.dataset.moduleUrl;

    });

    card.addEventListener("keydown", (event) => {

        if (event.target !== card) return;

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            window.location.href = card.dataset.moduleUrl;
        }

    });

});