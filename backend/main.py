import pickle
import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

# 1. Load your local ML Model
try:
    with open('crop_model.pkl', 'rb') as f:
        model = pickle.load(f)
    print("✅ Local Crop Model Loaded Successfully")
except Exception as e:
    print(f"❌ Error loading model: {e}")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class SoilData(BaseModel):
    n: float
    p: float
    k: float
    ph: float
    temp: float
    hum: float
    rain: float

@app.post("/recommend")
async def predict_crop(data: SoilData):
    try:
        # Convert incoming data to the format your model expects (usually a 2D array)
        features = np.array([[data.n, data.p, data.k, data.temp, data.hum, data.ph, data.rain]])
        
        # Make prediction
        prediction = model.predict(features)
        
        # Return the crop name (assuming prediction is a list/array of names)
        result = str(prediction[0])
        
        return {"guide": f"Based on your soil data, the best recommended crop is: {result.upper()}"}
    
    except Exception as e:
        return {"guide": f"Model Error: {str(e)}"}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)