import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';

// ⚠️ PASTE YOUR GEMINI API KEY HERE
const API_KEY = process.env.REACT_APP_CROP_API_KEY;

export default function AIChat() {
  const [messages, setMessages] = useState([
    { role: 'model', text: "🌾 Hello! I am your AgriSmart Assistant. You can now upload photos or use your camera to show me what's happening on your farm!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Helper to convert file to Base64 for Gemini
  async function fileToGenerativePart(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve({
        inlineData: { data: reader.result.split(',')[1], mimeType: file.type }
      });
      reader.readAsDataURL(file);
    });
  }

   const handleSend = async (e, attachedFile = null) => {
    if (e) e.preventDefault();
    if (!input.trim() && !attachedFile) return;

    const userText = input;
    setInput("");
    
    // UI Update
    const newMsg = { role: 'user', text: userText || "Sent an attachment" };
    const updatedMessages = [...messages, newMsg];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      const genAI = new GoogleGenerativeAI(API_KEY);
      
      // ✅ FIX: Using the real, active model name!
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      let promptHistory = "You are an expert agricultural assistant. Respond to the farmer's text and any attached images.\n\n";
      updatedMessages.forEach(msg => {
        promptHistory += `${msg.role === 'user' ? 'Farmer' : 'Assistant'}: ${msg.text}\n`;
      });

      let payload = [promptHistory];
      if (attachedFile) {
        const imagePart = await fileToGenerativePart(attachedFile);
        payload.push(imagePart);
      }

      const result = await model.generateContent(payload);
      setMessages(prev => [...prev, { role: 'model', text: result.response.text() }]);
      
    } catch (error) {
      console.error("Gemini API Error:", error);
      
      // Friendly error handling for high demand
      if (error.message.includes("503") || error.message.includes("high demand")) {
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: "⚠️ The server is currently experiencing high demand. Please wait a few seconds and try sending your message again!" 
        }]);
      } else {
        setMessages(prev => [...prev, { 
          role: 'model', 
          text: `❌ Connection Error: ${error.message}` 
        }]);
      }
    } finally {
      setLoading(false);
    }
  };

  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleSend(null, file); // Automatically sends when file is picked
    }
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h2 style={{ color: '#064e3b', margin: 0 }}>💬 AgriChat Assistant</h2>
      </div>

      <div style={styles.chatWindow}>
        {messages.map((msg, index) => (
          <div key={index} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: '15px' }}>
            <div style={{ ...styles.bubble, background: msg.role === 'user' ? '#10b981' : '#f1f5f9', color: msg.role === 'user' ? '#fff' : '#1e293b' }}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && <div style={styles.loading}>Typing...</div>}
        <div ref={chatEndRef} />
      </div>

      <form onSubmit={handleSend} style={styles.inputArea}>
        {/* Hidden File Input */}
        <input 
          type="file" 
          accept="image/*" 
          capture="environment" // This triggers the camera on mobile
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          onChange={onFileChange}
        />
        
        <button type="button" onClick={() => fileInputRef.current.click()} style={styles.attachBtn}>
          📎
        </button>

        <input 
          type="text" 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          placeholder="Ask a question..." 
          style={styles.chatInput}
          disabled={loading}
        />
        <button type="submit" style={loading ? styles.sendBtnDisabled : styles.sendBtn} disabled={loading}>
          Send
        </button>
      </form>
    </div>
  );
}

const styles = {
  card: { padding: '25px', background: '#fff', borderRadius: '15px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', height: '75vh' },
  header: { borderBottom: '2px solid #f1f5f9', paddingBottom: '10px', marginBottom: '15px' },
  chatWindow: { flex: 1, overflowY: 'auto', padding: '10px' },
  bubble: { maxWidth: '75%', padding: '12px 16px', borderRadius: '15px', whiteSpace: 'pre-wrap', fontSize: '0.95rem' },
  loading: { color: '#64748b', fontSize: '0.8rem', marginBottom: '10px' },
  inputArea: { display: 'flex', gap: '10px', alignItems: 'center' },
  chatInput: { flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1' },
  attachBtn: { background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '10px 15px', borderRadius: '10px', cursor: 'pointer', fontSize: '1.2rem' },
  sendBtn: { background: '#064e3b', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' },
  sendBtnDisabled: { background: '#94a3b8', color: 'white', border: 'none', padding: '12px 20px', borderRadius: '10px' }
};