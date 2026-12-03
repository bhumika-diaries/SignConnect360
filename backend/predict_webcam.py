
import cv2
import mediapipe as mp
import joblib
import pandas as pd

# Load trained AI model
model = joblib.load("sign_model.pkl")

mp_hands = mp.solutions.hands
mp_draw = mp.solutions.drawing_utils

camera = cv2.VideoCapture(0)

if not camera.isOpened():
    print("Webcam could not be opened!")
    exit()

with mp_hands.Hands(
    max_num_hands=2,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5
) as hands:

    while True:
        success, frame = camera.read()

        if not success:
            print("Camera frame not received!")
            break

        frame = cv2.flip(frame, 1)

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        result = hands.process(rgb)

        predicted_letter = "No hand detected"
        confidence = 0

        if result.multi_hand_landmarks:
            hand = result.multi_hand_landmarks[0]

            mp_draw.draw_landmarks(
                frame,
                hand,
                mp_hands.HAND_CONNECTIONS
            )

            # Extract 21 landmarks: x, y, z
            features = []

            for point in hand.landmark:
                features.extend([
                    point.x,
                    point.y,
                    point.z
                ])

            # Match the feature columns used during training
            input_data = pd.DataFrame(
                [features],
                columns=model.feature_names_in_
            )

            # Predict sign
            prediction = model.predict(input_data)[0]
            probabilities = model.predict_proba(input_data)[0]

            confidence = max(probabilities) * 100

            if confidence >= 60:
                predicted_letter = prediction
            else:
                predicted_letter = "Uncertain"

        # Display prediction
        cv2.putText(
            frame,
            f"Sign: {predicted_letter}",
            (20, 50),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 255, 0),
            2
        )

        cv2.putText(
            frame,
            f"Confidence: {confidence:.1f}%",
            (20, 90),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.7,
            (0, 255, 255),
            2
        )

        cv2.imshow("SignConnect 360 - Sign Recognition", frame)

        # Press Q to close
        if cv2.waitKey(1) & 0xFF == ord("q"):
            break

camera.release()
cv2.destroyAllWindows()
