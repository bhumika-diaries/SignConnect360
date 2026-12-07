
// =========================================
// SIGNCONNECT 360 — LESSON FUNCTIONALITY
// =========================================

import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";


// =========================================
// LESSON DETAILS
// =========================================

const courseId = "islFundamentals";
const lessonId = "lesson01";
const lessonTitle = "Introduction to ISL";

let currentUser = null;


// =========================================
// LOGIN STATUS — GUEST MODE
// =========================================

const loginStatus = document.createElement("div");

loginStatus.className = "login-status";

document.querySelector(".lesson-heading").after(loginStatus);


// =========================================
// LESSON COMPLETION UI
// =========================================

const completeLessonButton =
    document.getElementById("completeLesson");

const lessonMessage =
    document.getElementById("lessonMessage");

function showCompletedStatus() {

    const lessonStatus = document.querySelector(".lesson-status");
    const progressBar = document.querySelector(".sidebar-progress div");
    const progressText = document.querySelector(".sidebar-card > p:last-child");

    lessonStatus.innerHTML = `
        <span class="status-dot completed-dot"></span>
        COMPLETED
    `;

    progressBar.style.width = "100%";
    progressText.textContent = "100% OF LESSON COMPLETED";

    completeLessonButton.textContent = "LESSON COMPLETED ✓";
    completeLessonButton.disabled = true;
}


// =========================================
// CHECK SAVED FIREBASE PROGRESS
// =========================================

async function loadLessonProgress(user) {

    try {

        const userRef = doc(db, "users", user.uid);
        const userSnapshot = await getDoc(userRef);

        if (userSnapshot.exists()) {

            const userData = userSnapshot.data();

            const completed =
                userData.learningProgress?.[courseId]?.[lessonId]?.completed;

            if (completed) {
                showCompletedStatus();
                lessonMessage.textContent = "Your saved progress has been restored.";
            }

        }

    } catch (error) {

        console.error("Progress loading error:", error);
        lessonMessage.textContent =
            "Could not load saved progress. Please refresh and try again.";

    }

}


// =========================================
// AUTHENTICATION LISTENER
// =========================================

onAuthStateChanged(auth, async (user) => {

    currentUser = user;

    if (user) {

        loginStatus.innerHTML = `
            <span class="login-status-icon">✓</span>
            <span>LOGGED IN — Your learning progress can be saved.</span>
        `;

        loginStatus.classList.add("logged-in");
        await loadLessonProgress(user);
        try {
    const userRef = doc(db, "users", user.uid);

    await updateDoc(userRef, {
        [`learningProgress.${courseId}.lastVisitedLesson`]: {
            lessonId: lessonId,
            title: lessonTitle,
            visitedAt: serverTimestamp()
        }
    });

} catch (error) {
    console.error("Last visited lesson error:", error);
}

    } else {

        loginStatus.innerHTML = `
            <span class="login-status-icon">◈</span>
            <span>
                GUEST MODE — Your progress won't be saved.
                <a href="login.html">LOG IN ↗</a>
            </span>
        `;

        loginStatus.classList.remove("logged-in");

    }

});


// =========================================
// QUIZ FUNCTIONALITY
// =========================================


// =========================================
// QUIZ FUNCTIONALITY + SCORE TRACKING
// =========================================

const checkAnswerButton =
    document.getElementById("checkAnswer");

const quizFeedback =
    document.getElementById("quizFeedback");

checkAnswerButton.addEventListener("click", async () => {

    const selectedAnswer = document.querySelector(
        'input[name="quiz1"]:checked'
    );

    if (!selectedAnswer) {
        quizFeedback.textContent = "Please select an answer first.";
        return;
    }

    const isCorrect = selectedAnswer.value === "b";
    const score = isCorrect ? 1 : 0;

    if (isCorrect) {
        quizFeedback.textContent = "Correct! Excellent understanding.";
    } else {
        quizFeedback.textContent =
            "Not quite. Review the lesson and try again.";
    }

    // Guest mode: quiz works, but score is not saved
    if (!currentUser) {
        quizFeedback.textContent +=
            " Log in to save your quiz score.";
        return;
    }

    checkAnswerButton.disabled = true;
    checkAnswerButton.textContent = "SAVING SCORE...";

    try {

     const userRef = doc(db, "users", currentUser.uid);

await updateDoc(userRef, {
    [`quizScores.${courseId}.${lessonId}.score`]: score,
    [`quizScores.${courseId}.${lessonId}.totalQuestions`]: 1,
    [`quizScores.${courseId}.${lessonId}.attemptedAt`]: serverTimestamp()
});  

        quizFeedback.textContent +=
            " Your score has been saved!";

    } catch (error) {

        console.error("Quiz score saving error:", error);

        quizFeedback.textContent +=
            " Score could not be saved. Please try again.";

    } finally {

        checkAnswerButton.disabled = false;
        checkAnswerButton.textContent = "CHECK ANSWER ↗";

    }

});


// =========================================
// SAVE LESSON COMPLETION
// =========================================

completeLessonButton.addEventListener("click", async () => {

    if (completeLessonButton.disabled) return;

    if (!currentUser) {

        showCompletedStatus();

        lessonMessage.textContent =
            "Completed in guest mode. Log in to save your progress.";

        return;
    }

    completeLessonButton.disabled = true;
    completeLessonButton.textContent = "SAVING...";

    try {

        const userRef = doc(db, "users", currentUser.uid);

        await setDoc(userRef, {

            learningProgress: {
                [courseId]: {
                    [lessonId]: {
                        completed: true,
                        completedAt: serverTimestamp()
                    }
                }
            }

        }, { merge: true });

        showCompletedStatus();

        lessonMessage.textContent =
            "Lesson completed and progress saved successfully!";

    } catch (error) {

        console.error("Progress saving error:", error);

        completeLessonButton.disabled = false;
        completeLessonButton.textContent = "MARK AS COMPLETE ✓";

        lessonMessage.textContent =
            "Unable to save progress. Please try again.";

    }

});
