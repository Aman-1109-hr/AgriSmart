import React, { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

// ⚠️ PASTE YOUR API KEY HERE
const API_KEY = process.env.REACT_APP_CROP_API_KEY; 

export default function AgriDoctor() {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  // Converts the uploaded image to Base64 for the Gemini API
  async function fileToGenerativePart(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve({
          inlineData: {
            data: reader.result.split(',')[1],
            mimeType: file.type
          }
        });
      };
      reader.readAsDataURL(file);
    });
  }

  // Main function to call Gemini API
  const analyzeWithGemini = async () => {
    if (!imageFile) {
      alert("Please upload a plant photo first!");
      return;
    }

    setLoading(true);
    setResult("");

    try {
      const genAI = new GoogleGenerativeAI(API_KEY);
      
      
     // ✅ Change to this exact string

     const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const imagePart = await fileToGenerativePart(imageFile);

      const prompt = `
        You are an expert agricultural scientist and plant pathologist. 
        Analyze this image of a plant/leaf. 
        Provide a diagnosis in this exact format:
        
        **Disease/Issue:** [Name of the disease or deficiency]
        **Confidence:** [Your confidence percentage]
        **Symptoms Observed:** [What you see in the photo]
        **Action Plan:** [3-step treatment or prevention plan]
        
        Keep it concise and highly professional. If it looks healthy, state that it is healthy.
      `;

      const aiResponse = await model.generateContent([prompt, imagePart]);
      const text = aiResponse.response.text();
      
      setResult(text);
      
     } catch (error) {
      console.error("Gemini API Error:", error);
      // 🛑 Temporarily print the exact raw error to the screen
      setResult(`🛑 RAW ERROR: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  return (
    <div style={styles.card}>
      <h2 style={{color: '#064e3b', margin: '0 0 10px 0'}}>✨ AgriDoctor AI</h2>
      <p style={{color: '#64748b', fontSize: '0.9rem'}}>Powered by Google Gemini 1.5 Flash</p>

      <div style={styles.uploadArea}>
        <input type="file" accept="image/*" onChange={handleImageChange} style={styles.input} />
        
        {previewUrl && (
          <img src={previewUrl} alt="Crop Sample" style={styles.previewImage} />
        )}

        <button 
          onClick={analyzeWithGemini} 
          style={loading ? styles.btnDisabled : styles.btnGreen}
          disabled={loading}
        >
          {loading ? "🧠 AgriDoctor is analyzing..." : "🔍 Analyze Image with AI"}
        </button>
      </div>

      {result && (
        <div style={styles.resultBox}>
          <h3 style={{marginTop: 0, color: '#166534'}}>AI Diagnosis:</h3>
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', color: '#334155' }}>
            {result}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  card: { padding: '25px', background: '#fff', borderRadius: '15px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' },
  uploadArea: { display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px', padding: '20px', background: '#f8fafc', borderRadius: '12px', border: '2px dashed #cbd5e1' },
  input: { padding: '10px' },
  previewImage: { width: '100%', maxWidth: '300px', height: '200px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #cbd5e1' },
  btnGreen: { background: '#10b981', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' },
  btnDisabled: { background: '#94a3b8', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '8px', cursor: 'not-allowed', fontWeight: 'bold', fontSize: '1rem' },
  resultBox: { marginTop: '20px', padding: '20px', background: '#ecfdf5', borderRadius: '12px', border: '1px solid #a7f3d0' }
};