import { auth, db } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

// =========================================
// SIGNCONNECT 360 — MODULE DATA
// =========================================

const modules = {
    module01: {
        number: "01",
        title: "Introduction to ISL",
        description: "Discover Indian Sign Language and understand its importance in communication.",
        duration: "25 MIN",
        lessons: [
            {
                id: "lesson01",
                title: "Introduction to ISL",
                duration: "10 MIN",
                link: "lesson.html"
            },
            {
                id: "lesson02",
                title: "Understanding ISL",
                duration: "15 MIN",
                link: null
            }
        ]
    },

    module02: {
        number: "02",
        title: "Hand Shapes & Movements",
        description: "Understand basic hand shapes, movement and positioning.",
        duration: "30 MIN",
        lessons: [
            { id: "lesson03", title: "Basic Hand Shapes", duration: "10 MIN", link: null },
            { id: "lesson04", title: "Hand Movement", duration: "10 MIN", link: null },
            { id: "lesson05", title: "Hand Positioning", duration: "10 MIN", link: null }
        ]
    },

    module03: {
        number: "03",
        title: "Facial Expressions & Body Language",
        description: "Explore how facial expressions and body movements contribute to ISL.",
        duration: "30 MIN",
        lessons: [
            { id: "lesson06", title: "Facial Expressions", duration: "15 MIN", link: null },
            { id: "lesson07", title: "Body Language", duration: "15 MIN", link: null }
        ]
    },

    module04: {
        number: "04",
        title: "Basic Communication Practice",
        description: "Apply your knowledge through guided practice and revision.",
        duration: "35 MIN",
        lessons: [
            { id: "lesson08", title: "Basic Communication", duration: "10 MIN", link: null },
            { id: "lesson09", title: "Everyday Practice", duration: "15 MIN", link: null },
            { id: "lesson10", title: "Revision and Practice", duration: "10 MIN", link: null }
        ]
    }
};

// =========================================
// LOAD SELECTED MODULE
// =========================================

const params = new URLSearchParams(window.location.search);
const moduleId = params.get("id");

const selectedModule = modules[moduleId];

if (!selectedModule) {
    document.getElementById("moduleTitle").textContent =
        "MODULE NOT FOUND";

    document.getElementById("moduleDescription").textContent =
        "Please return to the course page and select a valid module.";

} else {

    document.getElementById("moduleNumber").textContent =
        `// MODULE ${selectedModule.number}`;

    document.getElementById("moduleTitle").textContent =
        selectedModule.title.toUpperCase();

    document.getElementById("moduleDescription").textContent =
        selectedModule.description;

    document.getElementById("moduleDuration").textContent =
        selectedModule.duration;

    document.getElementById("moduleLessonCount").textContent =
        `${selectedModule.lessons.length} LESSONS`;

}

// =========================================
// DISPLAY MODULE LESSONS
// =========================================

if (selectedModule) {

    const lessonList = document.getElementById("lessonList");

    selectedModule.lessons.forEach((lesson, index) => {

        const lessonCard = document.createElement("article");
        lessonCard.className = "module-lesson-card";
        lessonCard.dataset.lessonId = lesson.id;

        lessonCard.innerHTML = `
            <div class="lesson-number">${String(index + 1).padStart(2, "0")}</div>

            <div class="lesson-information">
                <h3>${lesson.title}</h3>
                <span>${lesson.duration}</span>
                <span class="lesson-status">NOT STARTED</span>
            </div>

            <a href="${lesson.link || '#'}"
               class="module-lesson-action"
               ${lesson.link ? "" : 'aria-disabled="true"'}
            >
                ${lesson.link ? "OPEN ↗" : "COMING SOON"}
            </a>
        `;

        lessonList.appendChild(lessonCard);

    });

}// =========================================
// FIREBASE LESSON PROGRESS
// =========================================

const courseId = "islFundamentals";

onAuthStateChanged(auth, async (user) => {

    if (!user || !selectedModule) return;

    try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) return;

        const userData = userSnap.data();

        const courseProgress =
            userData.learningProgress?.[courseId] || {};

        console.log("Module progress loaded:", courseProgress);
        selectedModule.lessons.forEach((lesson) => {

    const lessonCard = document.querySelector(
        `[data-lesson-id="${lesson.id}"]`
    );

    if (!lessonCard) return;

    const statusLabel = lessonCard.querySelector(".lesson-status");

    const lessonProgress = courseProgress[lesson.id];

    const lastVisited = courseProgress.lastVisitedLesson;

if (lessonProgress?.completed === true) {

    statusLabel.textContent = "COMPLETED ✓";
    statusLabel.classList.add("completed");

} else if (lastVisited?.lessonId === lesson.id) {

    statusLabel.textContent = "IN PROGRESS";
    statusLabel.classList.add("in-progress");

}

});

        // =========================================
        // UPDATE MODULE PROGRESS SUMMARY
        // =========================================

        const totalLessons = selectedModule.lessons.length;

        const completedCount = selectedModule.lessons.filter(
            lesson => courseProgress[lesson.id]?.completed === true
        ).length;

        const percentage = totalLessons > 0
            ? Math.round((completedCount / totalLessons) * 100)
            : 0;

        document.getElementById("completedLessons").textContent =
            `${completedCount} / ${totalLessons}`;

        document.getElementById("progressPercentage").textContent =
            `${percentage}%`;

        document.getElementById("progressFill").style.width =
            `${percentage}%`;
            
    } catch (error) {
        console.error("Error loading module progress:", error);
    }

});