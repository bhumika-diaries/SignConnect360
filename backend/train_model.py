import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report

# Load dataset
data = pd.read_csv("dataset.csv")

# Separate input features and labels
X = data.drop("label", axis=1)
y = data["label"]

print("Dataset loaded!")
print("Total samples:", len(data))
print("Letters:", y.unique())

# Split data for training and testing
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# Create machine learning model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

# Train the model
print("Training model...")
model.fit(X_train, y_train)

# Test the model
predictions = model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

print("\nModel training complete!")
print("Accuracy:", accuracy * 100, "%")

print("\nClassification Report:")
print(classification_report(y_test, predictions))

# Save trained model
joblib.dump(model, "sign_model.pkl")

print("\nModel saved as sign_model.pkl")
