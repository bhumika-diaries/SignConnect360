
import cv2
import mediapipe as mp
import csv
import os
import time

LABELS = ["C", "D", "L", "O", "U", "V"]
SAMPLES = 50

dataset_path = os.path.join(
    os.path.dirname(__file__), "dataset.csv"
)

mp_hands = mp.solutions.hands
mp_draw = mp.solutions.drawing_utils

with open(dataset_path, "w", newline="") as file:
    writer = csv.writer(file)

    header = ["label"]
    for i in range(21):
        header += [f"x{i}", f"y{i}", f"z{i}"]
    writer.writerow(header)

    camera = cv2.VideoCapture(0)

    with mp_hands.Hands(
        max_num_hands=2,
        min_detection_confidence=0.5,
        min_tracking_confidence=0.5
    ) as hands:

        for label in LABELS:
            count = 0
            collecting = False
            last_time = 0

            print(f"Show sign {label}. Press S to start.")

            while count < SAMPLES:
                success, frame = camera.read()

                if not success:
                    print("Camera not working!")
                    break

                frame = cv2.flip(frame, 1)
                rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                result = hands.process(rgb)

                if result.multi_hand_landmarks:
                    hand = result.multi_hand_landmarks[0]

                    mp_draw.draw_landmarks(
                        frame,
                        hand,
                        mp_hands.HAND_CONNECTIONS
                    )

                    if collecting and time.time() - last_time >= 0.1:
                        row = [label]

                        for point in hand.landmark:
                            row.extend([
                                point.x,
                                point.y,
                                point.z
                            ])

                        writer.writerow(row)
                        file.flush()

                        count += 1
                        last_time = time.time()

                text = (
                    f"{label}: {count}/{SAMPLES}"
                    if collecting
                    else f"Show {label} - Press S"
                )

                cv2.putText(
                    frame, text, (20, 40),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.8, (0, 255, 0), 2
                )

                cv2.imshow("SignConnect 360 Data Collection", frame)

                key = cv2.waitKey(1) & 0xFF

                if key == ord("s"):
                    collecting = True

                if key == ord("q"):
                    camera.release()
                    cv2.destroyAllWindows()
                    exit()

            print(f"{label} completed!")

    camera.release()
    cv2.destroyAllWindows()

print("DATA COLLECTION COMPLETE!")
print("Dataset saved:", dataset_path)
