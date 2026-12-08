
// =====================================
// SIGNCONNECT 360 — 3D AVATAR VIEWER
// =====================================

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js";

import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";

const container = document.getElementById("avatarContainer");

if (container) {

    // SCENE
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf1f1f1);

    // CAMERA
    const camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        1000
    );

camera.position.set(0, 0.55, 2.0);
camera.fov = 35;
camera.updateProjectionMatrix();

    // RENDERER
    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false
    });

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.appendChild(renderer.domElement);

    // ORBIT CONTROLS
    const controls = new OrbitControls(
        camera,
        renderer.domElement
    );

    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = true;
controls.target.set(0, 0.55, 0);

    // LIGHTING
    const light = new THREE.HemisphereLight(
        0xffffff,
        0x888888,
        2
    );

    scene.add(light);

    const directionalLight = new THREE.DirectionalLight(
        0xffffff,
        2
    );

    directionalLight.position.set(2, 4, 5);
    scene.add(directionalLight);

    // ANIMATION SYSTEM
    const clock = new THREE.Clock();

    let mixer = null;
    let currentAction = null;

    // STATUS
    const avatarStatus = document.querySelector(".avatar-status");
    const avatarLoading = document.getElementById("avatarLoading");

    function updateAvatarStatus(message) {
        if (avatarStatus) {
            avatarStatus.textContent = message;
        }
    }

    // LOAD HUMAN AVATAR
    const loader = new GLTFLoader();

    updateAvatarStatus("LOADING AVATAR");

    loader.load(
        "models/mei-casual.gltf",

        (gltf) => {

            const avatar = gltf.scene;

            // Calculate model dimensions
            const box = new THREE.Box3().setFromObject(avatar);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());

            // Normalize model size
            const targetHeight = 2.2;
            const scale = targetHeight / size.y;

            avatar.scale.setScalar(scale);

            // Center model
            avatar.position.x = -center.x * scale;
            avatar.position.y = -center.y * scale;
            avatar.position.z = -center.z * scale;

            scene.add(avatar);

            // CAMERA TARGET
            controls.target.set(0, 0, 0);
            camera.lookAt(0, 0, 0);
            controls.update();

            // LOAD AVAILABLE ANIMATIONS
            if (gltf.animations && gltf.animations.length > 0) {

                mixer = new THREE.AnimationMixer(avatar);

                currentAction = mixer.clipAction(
                    gltf.animations[0]
                );

                currentAction.play();

                updateAvatarStatus("AVATAR LOADED");

            } else {

                updateAvatarStatus("MODEL LOADED - NO ANIMATION");

            }

            // Hide loading screen
            if (avatarLoading) {
                avatarLoading.style.display = "none";
            }

            console.log("SignConnect 360 avatar loaded!");
            console.log("Available animations:", gltf.animations.length);

        },

        (progress) => {
            if (progress.total > 0) {
                const percent = Math.round(
                    (progress.loaded / progress.total) * 100
                );

                updateAvatarStatus("LOADING " + percent + "%");
            }
        },

        (error) => {

            console.error("Avatar loading failed:", error);

            updateAvatarStatus("MODEL LOADING FAILED");

        }
    );

    // PLAY BUTTON
    const playButton = document.getElementById("playAvatar");

    playButton?.addEventListener("click", () => {

        if (currentAction) {
            currentAction.paused = false;
            currentAction.play();

            updateAvatarStatus("PLAYING ANIMATION");
        } else {
            updateAvatarStatus("NO ANIMATION AVAILABLE");
        }

    });

    // PAUSE BUTTON
    const pauseButton = document.getElementById("pauseAvatar");

    pauseButton?.addEventListener("click", () => {

        if (currentAction) {
            currentAction.paused = true;

            updateAvatarStatus("ANIMATION PAUSED");
        } else {
            updateAvatarStatus("NO ANIMATION AVAILABLE");
        }

    });

    // REPLAY BUTTON
    const replayButton = document.getElementById("replayAvatar");

    replayButton?.addEventListener("click", () => {

        if (currentAction) {
            currentAction.reset();
            currentAction.play();

            updateAvatarStatus("REPLAYING ANIMATION");
        } else {
            updateAvatarStatus("NO ANIMATION AVAILABLE");
        }

    });

    // ANIMATION LOOP
    function animate() {

        requestAnimationFrame(animate);

        const delta = clock.getDelta();

        if (mixer) {
            mixer.update(delta);
        }

        controls.update();

        renderer.render(scene, camera);
    }

    animate();

    // RESPONSIVE RESIZE
    window.addEventListener("resize", () => {

        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);

    });

    console.log("SignConnect 360 avatar viewer initialized!");

}
