import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import pickle

# 1. Load the data
df = pd.read_csv('Crop_recommendation.csv')

# 2. Separate input (Soil/Weather) and output (Crop Name)
X = df[['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']]
y = df['label']

# 3. Create and Train the AI (Random Forest is great for Agri data)
model = RandomForestClassifier()
model.fit(X, y)

# 4. Save the "Brain" so the website can use it later
with open('crop_model.pkl', 'wb') as f:
    pickle.dump(model, f)

print("AI Training Complete! File 'crop_model.pkl' created.")