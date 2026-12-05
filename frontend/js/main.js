
// =====================================
// SIGNCONNECT 360 — MAIN JAVASCRIPT
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    // MODE SWITCHING
    const signModeBtn = document.getElementById("signModeBtn");
    const speechModeBtn = document.getElementById("speechModeBtn");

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

    // CAMERA PREVIEW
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

    // SPEECH INPUT PLACEHOLDER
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

    // TEXT SUBMISSION PLACEHOLDER
    const convertTextBtn = document.getElementById("convertText");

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

    // INITIAL STATE
    switchMode("sign");

    console.log("SignConnect 360 frontend initialized successfully.");
});
