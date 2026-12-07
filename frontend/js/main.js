
// =====================================
// SIGNCONNECT 360 — MAIN JAVASCRIPT
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // MODE SWITCHING
    // =====================================

    const signModeBtn = document.getElementById("signModeButton");
    const speechModeBtn = document.getElementById("speechModeButton");

    const signWorkspace = document.getElementById("signWorkspace");
    const speechWorkspace = document.getElementById("speechWorkspace");

    function switchMode(mode) {
        if (!signWorkspace || !speechWorkspace) return;

        const isSignMode = mode === "sign";

        signWorkspace.hidden = !isSignMode;
        speechWorkspace.hidden = isSignMode;

        signModeBtn?.classList.toggle("active", isSignMode);
        speechModeBtn?.classList.toggle("active", !isSignMode);

        signModeBtn?.setAttribute("aria-pressed", String(isSignMode));
        speechModeBtn?.setAttribute("aria-pressed", String(!isSignMode));
    }

    signModeBtn?.addEventListener("click", () => switchMode("sign"));
    speechModeBtn?.addEventListener("click", () => switchMode("speech"));


    // =====================================
    // CAMERA PREVIEW
    // =====================================

    const cameraPreview = document.getElementById("cameraPreview");
    const cameraPlaceholder = document.getElementById("cameraPlaceholder");
    const startCameraBtn = document.getElementById("startCamera");
    const stopCameraBtn = document.getElementById("stopCamera");
    const cameraStatus = document.getElementById("cameraStatus");

    let cameraStream = null;

    function updateCameraStatus(message) {
        if (cameraStatus) {
            cameraStatus.textContent = message;
        }
    }

    async function startCamera() {
        if (!navigator.mediaDevices?.getUserMedia) {
            updateCameraStatus("Camera access is not supported in this browser.");
            return;
        }

        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false
            });

            cameraPreview.srcObject = cameraStream;
            cameraPreview.hidden = false;

            if (cameraPlaceholder) {
                cameraPlaceholder.hidden = true;
            }

            await cameraPreview.play();

            updateCameraStatus("Camera active — recognition is not connected yet.");

            if (startCameraBtn) startCameraBtn.disabled = true;
            if (stopCameraBtn) stopCameraBtn.disabled = false;

        } catch (error) {
            console.error("Camera error:", error);

            if (error.name === "NotAllowedError") {
                updateCameraStatus("Camera permission denied. Please allow camera access.");
            } else {
                updateCameraStatus("Unable to start camera. Please try again.");
            }
        }
    }

    function stopCamera() {
        if (cameraStream) {
            cameraStream.getTracks().forEach(track => track.stop());
            cameraStream = null;
        }

        if (cameraPreview) {
            cameraPreview.srcObject = null;
            cameraPreview.hidden = true;
        }

        if (cameraPlaceholder) {
            cameraPlaceholder.hidden = false;
        }

        updateCameraStatus("Camera stopped.");

        if (startCameraBtn) startCameraBtn.disabled = false;
        if (stopCameraBtn) stopCameraBtn.disabled = true;
    }

    startCameraBtn?.addEventListener("click", startCamera);
    stopCameraBtn?.addEventListener("click", stopCamera);

    if (stopCameraBtn) stopCameraBtn.disabled = true;


    // =====================================
    // SPEECH INPUT
    // =====================================

    const startSpeechBtn = document.getElementById("startSpeech");
    const speechStatus = document.getElementById("speechStatus");
    const messageInput = document.getElementById("messageInput");

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    let recognition = null;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.lang = "en-IN";
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onresult = event => {
            const transcript = event.results[0][0].transcript;

            if (messageInput) {
                messageInput.value = transcript;
            }

            if (speechStatus) {
                speechStatus.textContent = "Speech captured successfully.";
            }
        };

        recognition.onerror = () => {
            if (speechStatus) {
                speechStatus.textContent = "Speech recognition failed. Please try again.";
            }
        };

        recognition.onend = () => {
            if (startSpeechBtn) startSpeechBtn.disabled = false;
        };
    }

    startSpeechBtn?.addEventListener("click", () => {
        if (!recognition) {
            if (speechStatus) {
                speechStatus.textContent =
                    "Speech recognition is not supported in this browser.";
            }
            return;
        }

        try {
            recognition.start();
            startSpeechBtn.disabled = true;

            if (speechStatus) {
                speechStatus.textContent = "Listening...";
            }
        } catch (error) {
            if (speechStatus) {
                speechStatus.textContent = "Please wait and try again.";
            }
        }
    });


    
    // =====================================
    // TEXT SUBMISSION + TEXT TO SPEECH
    // =====================================

    const convertTextBtn = document.getElementById("convertText");
    const speakMessageBtn = document.getElementById("speakMessage");

    convertTextBtn?.addEventListener("click", () => {
        const text = messageInput?.value.trim();

        if (!text) {
            if (speechStatus) {
                speechStatus.textContent = "Please enter or speak a message first.";
            }
            return;
        }

        if (speechStatus) {
            speechStatus.textContent =
                "Message ready. 3D sign animation will be connected later.";
        }
    });

    function speakText(text, statusElement) {
        if (!("speechSynthesis" in window)) {
            if (statusElement) {
                statusElement.textContent =
                    "Text-to-speech is not supported in this browser.";
            }
            return;
        }

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "en-IN";
        utterance.rate = 1;
        utterance.pitch = 1;

        utterance.onstart = () => {
            if (statusElement) statusElement.textContent = "Speaking...";
        };

        utterance.onend = () => {
            if (statusElement) statusElement.textContent = "Audio finished.";
        };

        utterance.onerror = () => {
            if (statusElement) statusElement.textContent =
                "Unable to play audio. Please try again.";
        };

        window.speechSynthesis.speak(utterance);
    }

    speakMessageBtn?.addEventListener("click", () => {
        const text = messageInput?.value.trim();

        if (!text) {
            if (speechStatus) {
                speechStatus.textContent = "Please enter a message first.";
            }
            return;
        }

        speakText(text, speechStatus);
    });

    // Play recognized sign text aloud
    const speakResultBtn = document.getElementById("speakResult");

    speakResultBtn?.addEventListener("click", () => {
        const text = document.getElementById("detectedText")?.textContent.trim();

        if (!text || text === "Waiting for sign recognition...") {
            updateCameraStatus("No recognized text available to play yet.");
            return;
        }

        speakText(text, cameraStatus);
    });



    // =====================================
    // COMMUNITY FEEDBACK — EMAILJS
    // =====================================

    const feedbackForm = document.getElementById("feedbackForm");
    const feedbackStatus = document.getElementById("feedbackStatus");

    const feedbackSubmitBtn = feedbackForm?.querySelector('button[type="submit"]');

    // Replace these three values with your EmailJS details.
    const EMAILJS_PUBLIC_KEY = "HPcrk7bjaaQK0nu14";
    const EMAILJS_SERVICE_ID = "service_1n047vg";
    const EMAILJS_TEMPLATE_ID = "template_n1ccvan";
    const THANK_YOU_TEMPLATE_ID = "template_1w6qf5o";

    // Initialize EmailJS
    emailjs.init({
         publicKey: EMAILJS_PUBLIC_KEY
});

    if (feedbackForm) {
        feedbackForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            if (!window.emailjs) {
                feedbackStatus.textContent =
                    "Email service is unavailable. Please refresh and try again.";
                return;
            }

            const userName = document.getElementById("feedbackName")?.value.trim();
            const userEmail = document.getElementById("feedbackEmail")?.value.trim();
            const feedbackMessage = document.getElementById("feedbackMessage")?.value.trim();

            if (!userName || !userEmail || !feedbackMessage) {
                feedbackStatus.textContent = "Please complete all fields.";
                return;
            }

            const templateParams = {
                user_name: userName,
                user_email: userEmail,
                feedback_message: feedbackMessage
            };

            try {
                if (feedbackSubmitBtn) {
                    feedbackSubmitBtn.disabled = true;
                    feedbackSubmitBtn.textContent = "SENDING...";
                }

                feedbackStatus.textContent = "Sending your feedback...";

                // 1. Send feedback notification to the project owner
await emailjs.send(
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    templateParams
);

// 2. Send thank-you email to the visitor
try {
    await emailjs.send(
        EMAILJS_SERVICE_ID,
        THANK_YOU_TEMPLATE_ID,
        templateParams
    );
} catch (confirmationError) {
    console.error(
        "Thank-you email error:",
        confirmationError.status,
        confirmationError.text
    );
}

// Show success message
feedbackStatus.textContent =
    "Thank you! Your feedback has been sent successfully.";

            } catch (error) {
                console.error("EmailJS error:", error);

                feedbackStatus.textContent =
                    "Unable to send feedback right now. Please try again.";
            } finally {
                if (feedbackSubmitBtn) {
                    feedbackSubmitBtn.disabled = false;
                    feedbackSubmitBtn.textContent = "SEND FEEDBACK";
                }
            }
        });
    }


    // =====================================
    // INITIAL STATE
    // =====================================

    switchMode("sign");

    console.log("SignConnect 360 frontend initialized successfully.");
});
