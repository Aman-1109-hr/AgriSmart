import React, { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

// ⚠️ PASTE YOUR GEMINI API KEY HERE
const API_KEY =process.env.REACT_APP_CROP_API_KEY ;

export default function CropPredictor({ user, weather }) {
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);

  const getPrediction = async () => {
    setLoading(true);
    try {
      const genAI = new GoogleGenerativeAI(API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `
        You are an expert agricultural scientist. Based on the following data, predict the 3 most suitable crops for a farmer.
        
        Location: ${user.district}, ${user.state}
        Current Temp: ${weather.temp}
        Current Humidity: ${weather.humidity}
        Farm Area: ${user.area} acres
        
        Provide the result in this format:
        1. **[Crop Name]**: [Brief reason why it fits this climate/location]
        2. **Expected Yield**: [Estimated quintals per acre]
        3. **Best Planting Month**: [Month name]
        
        Keep it professional and data-driven.
      `;

      const result = await model.generateContent(prompt);
      setPrediction(result.response.text());
     } catch (error) {
      console.error("Prediction Error:", error);
      setPrediction(`❌ Error: ${error.message}`); // This will show the actual reason
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.card}>
      <h2 style={{ color: '#064e3b', margin: '0 0 10px 0' }}>🌱 AI Crop Predictor</h2>
      <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
        Analyzing soil trends in <b>{user.district || "your area"}</b> with current <b>{weather.temp}</b> weather.
      </p>

      <button 
        onClick={getPrediction} 
        style={loading ? styles.btnDisabled : styles.btnGreen}
        disabled={loading}
      >
        {loading ? "⌛ Analyzing Soil & Climate..." : "🚀 Generate Prediction"}
      </button>

      {prediction && (
        <div style={styles.resultBox}>
          <h3 style={{ marginTop: 0, color: '#166534' }}>Top Recommendations:</h3>
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: '#334155' }}>
            {prediction}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  card: { padding: '25px', background: '#fff', borderRadius: '15px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' },
  btnGreen: { background: '#10b981', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', marginTop: '15px' },
  btnDisabled: { background: '#94a3b8', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '8px', cursor: 'not-allowed', marginTop: '15px' },
  resultBox: { marginTop: '20px', padding: '20px', background: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0' }
};