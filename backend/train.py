import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import pickle

# Load dataset
df = pd.read_csv("Crop_recommendation.csv")
X = df[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]
y = df['label']

# Train the model
model = RandomForestClassifier()
model.fit(X, y)

# Save the model
with open("crop_model.pkl", "wb") as f:
    pickle.dump(model, f)

print("AI Brain (crop_model.pkl) created successfully!")