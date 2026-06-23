import React, { useState, useEffect, useRef } from 'react';
import Predictor from './Predictor';
import Mills from './Mills'; // 1. Add this import

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('home');
  
  // Get today's date in YYYY-MM-DD format for default inputs
  const today = new Date().toISOString().split('T')[0];
  
  // 1. LEDGER STATE
  const [expenses, setExpenses] = useState([]);
  const [expForm, setExpForm] = useState({ name: "", amount: "", date: today });
  const [sales, setSales] = useState([]);
  const [saleForm, setSaleForm] = useState({ crop: "", amount: "", date: today });

  // 2. Profile State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || 'Farmer',
    email: user?.email || '',
    area: user?.area || ''
  });

  // 3. Real-Time Chat State
  const [chatMessages, setChatMessages] = useState([]);
  const [newChat, setNewChat] = useState("");
  const ws = useRef(null); 
  const chatEndRef = useRef(null); 

  // Math Logic for Overview Tab
  const totalExp = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const totalRev = sales.reduce((acc, curr) => acc + curr.amount, 0);
  const profit = totalRev - totalExp;

  // --- WEBSOCKET CONNECTION LOGIC ---
  useEffect(() => {
    ws.current = new WebSocket("ws://127.0.0.1:8000/ws/chat");
    ws.current.onopen = () => console.log("Connected to Kisan Chaupal");
    ws.current.onmessage = (event) => {
      const incomingMessage = JSON.parse(event.data);
      setChatMessages((prev) => [...prev, incomingMessage]);
    };
    return () => {
      if (ws.current) ws.current.close();
    };
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, activeTab]);

  // --- HANDLERS ---
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newChat.trim() || !ws.current) return;
    
    const messageData = {
      id: Date.now(),
      sender: profileData.fullName,
      text: newChat,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      senderEmail: profileData.email 
    };
    
    ws.current.send(JSON.stringify(messageData));
    setNewChat("");
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    setIsEditingProfile(false); 
  };

  // --- DELETE HANDLERS ---
  const handleDeleteExpense = (id) => {
    setExpenses(expenses.filter(item => item.id !== id));
  };

  const handleDeleteSale = (id) => {
    setSales(sales.filter(item => item.id !== id));
  };

  return (
    <div style={styles.wrapper}>
      {/* SIDEBAR */}
      <aside style={styles.sidebar}>
        <h2 style={{ color: '#4ade80' }}>AgriSmart</h2>
        <div onClick={() => setActiveTab('home')} style={activeTab === 'home' ? styles.activeNav : styles.navItem}>🏠 Overview</div>
        <div onClick={() => setActiveTab('ledger')} style={activeTab === 'ledger' ? styles.activeNav : styles.navItem}>📊 Ledger (Exp/Sales)</div>
        <div onClick={() => setActiveTab('predict')} style={activeTab === 'predict' ? styles.activeNav : styles.navItem}>🌱 AI Predictor</div>
        <div onClick={() => setActiveTab('community')} style={activeTab === 'community' ? styles.activeNav : styles.navItem}>💬 Community Chat</div>
         <div onClick={() => setActiveTab('mills')} style={activeTab === 'mills' ? styles.activeNav : styles.navItem}>🏭 Nearby Mills</div>
        <div onClick={() => setActiveTab('profile')} style={activeTab === 'profile' ? styles.activeNav : styles.navItem}>👤 Profile</div>
        <button onClick={onLogout} style={styles.exitBtn}>Exit to Home</button>
      </aside>

      {/* MAIN CONTENT */}
      <main style={styles.main}>
        <header style={styles.header}>
          <h1 style={{ margin: 0, color: '#064e3b' }}>Farmer Portal</h1>
          <div style={styles.badge}>{profileData.fullName.charAt(0).toUpperCase()}</div>
        </header>

        <section style={{ padding: '30px' }}>
          
          {/* 1. OVERVIEW TAB */}
          {activeTab === 'home' && (
            <div style={styles.grid}>
              <div style={{ ...styles.statCard, borderLeft: '8px solid #ef4444' }}>
                <p style={styles.cardLabel}>Total Expenses</p>
                <h2 style={{ margin: '10px 0 0 0' }}>₹{totalExp}</h2>
              </div>
              <div style={{ ...styles.statCard, borderLeft: '8px solid #10b981' }}>
                <p style={styles.cardLabel}>Total Sales</p>
                <h2 style={{ margin: '10px 0 0 0' }}>₹{totalRev}</h2>
              </div>
              <div style={{ ...styles.statCard, borderLeft: '8px solid #3b82f6' }}>
                <p style={styles.cardLabel}>Net Profit</p>
                <h2 style={{ margin: '10px 0 0 0', color: profit >= 0 ? '#10b981' : '#ef4444' }}>₹{profit}</h2>
              </div>
            </div>
          )}

          {/* 2. LEDGER TAB */}
          {activeTab === 'ledger' && (
            <div style={{ display: 'grid', gap: '20px' }}>
              
              {/* EXPENSE SECTION */}
              <div style={styles.card}>
                <h3 style={{ marginTop: 0, color: '#ef4444' }}>📉 Expense Tracker</h3>
                <form style={styles.row} onSubmit={(e) => { 
                  e.preventDefault(); 
                  setExpenses([...expenses, { ...expForm, amount: parseFloat(expForm.amount), id: Date.now() }]); 
                  setExpForm({name:"", amount:"", date: today});
                }}>
                  <input type="date" style={styles.input} value={expForm.date} onChange={e => setExpForm({...expForm, date: e.target.value})} required />
                  <input placeholder="Item (e.g. Seeds)" style={styles.input} value={expForm.name} onChange={e => setExpForm({...expForm, name: e.target.value})} required />
                  <input type="number" placeholder="Cost ₹" style={styles.input} value={expForm.amount} onChange={e => setExpForm({...expForm, amount: e.target.value})} required />
                  <button type="submit" style={styles.btnRed}>Save Cost</button>
                </form>

                {/* EXPENSE TABLE */}
                <div style={styles.tableContainer}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Date</th>
                        <th style={styles.th}>Item</th>
                        <th style={styles.th}>Amount</th>
                        <th style={{...styles.th, textAlign: 'center'}}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.sort((a,b) => new Date(b.date) - new Date(a.date)).map(item => (
                        <tr key={item.id}>
                          <td style={styles.td}>{item.date}</td>
                          <td style={styles.td}>{item.name}</td>
                          <td style={{...styles.td, color: '#ef4444', fontWeight: 'bold'}}>-₹{item.amount}</td>
                          <td style={{...styles.td, textAlign: 'center'}}>
                            <button onClick={() => handleDeleteExpense(item.id)} style={styles.deleteBtn} title="Delete">❌</button>
                          </td>
                        </tr>
                      ))}
                      {expenses.length === 0 && <tr><td colSpan="4" style={{textAlign: 'center', padding: '15px', color: '#999'}}>No expenses recorded yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SALES SECTION */}
              <div style={styles.card}>
                <h3 style={{ marginTop: 0, color: '#10b981' }}>📈 Sales Records</h3>
                <form style={styles.row} onSubmit={(e) => { 
                  e.preventDefault(); 
                  setSales([...sales, { ...saleForm, amount: parseFloat(saleForm.amount), id: Date.now() }]); 
                  setSaleForm({crop:"", amount:"", date: today});
                }}>
                  <input type="date" style={styles.input} value={saleForm.date} onChange={e => setSaleForm({...saleForm, date: e.target.value})} required />
                  <input placeholder="Crop (e.g. Wheat)" style={styles.input} value={saleForm.crop} onChange={e => setSaleForm({...saleForm, crop: e.target.value})} required />
                  <input type="number" placeholder="Sale Price ₹" style={styles.input} value={saleForm.amount} onChange={e => setSaleForm({...saleForm, amount: e.target.value})} required />
                  <button type="submit" style={styles.btnGreen}>Save Sale</button>
                </form>

                {/* SALES TABLE */}
                <div style={styles.tableContainer}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Date</th>
                        <th style={styles.th}>Crop</th>
                        <th style={styles.th}>Amount</th>
                        <th style={{...styles.th, textAlign: 'center'}}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sales.sort((a,b) => new Date(b.date) - new Date(a.date)).map(item => (
                        <tr key={item.id}>
                          <td style={styles.td}>{item.date}</td>
                          <td style={styles.td}>{item.crop}</td>
                          <td style={{...styles.td, color: '#10b981', fontWeight: 'bold'}}>+₹{item.amount}</td>
                          <td style={{...styles.td, textAlign: 'center'}}>
                            <button onClick={() => handleDeleteSale(item.id)} style={styles.deleteBtn} title="Delete">❌</button>
                          </td>
                        </tr>
                      ))}
                      {sales.length === 0 && <tr><td colSpan="4" style={{textAlign: 'center', padding: '15px', color: '#999'}}>No sales recorded yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* 3. AI PREDICTOR TAB */}
          {activeTab === 'predict' && <Predictor />}
          
          {/* 4. COMMUNITY CHAT TAB */}
          {activeTab === 'community' && (
            <div style={{ ...styles.card, display: 'flex', flexDirection: 'column', height: '65vh', padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                <h2 style={{ margin: 0, color: '#0f172a' }}>Kisan Chaupal (Live Chat)</h2>
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>You are connected live with other farmers. Ask questions or share tips!</p>
              </div>
              
              <div style={styles.chatBox}>
                {chatMessages.length === 0 && (
                  <p style={{textAlign: 'center', color: '#94a3b8', marginTop: '20px'}}>Be the first to say hello!</p>
                )}
                {chatMessages.map((msg) => {
                  const isMe = msg.senderEmail === profileData.email; 
                  return (
                    <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', marginBottom: '15px' }}>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '3px', marginLeft: '5px', marginRight: '5px' }}>
                        {isMe ? "You" : msg.sender} • {msg.time}
                      </span>
                      <div style={{
                        ...styles.chatBubble,
                        background: isMe ? '#166534' : '#e2e8f0',
                        color: isMe ? '#fff' : '#0f172a',
                        borderRadius: isMe ? '15px 15px 0 15px' : '15px 15px 15px 0'
                      }}>
                        {msg.text}
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} /> 
              </div>

              <form onSubmit={handleSendMessage} style={styles.chatInputArea}>
                <input 
                  type="text" 
                  placeholder="Type your message..." 
                  style={styles.chatInput} 
                  value={newChat} 
                  onChange={e => setNewChat(e.target.value)} 
                />
                <button type="submit" style={styles.btnSend}>Send</button>
              </form>
            </div>
          )}
             {activeTab === 'mills' && <Mills profileLocation={profileData.area || 'Rewari'} />}
          {/* 5. PROFILE TAB */}
          {activeTab === 'profile' && (
            <div style={{ ...styles.card, maxWidth: '600px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ margin: 0 }}>Personal Information</h2>
                {!isEditingProfile && (
                  <button onClick={() => setIsEditingProfile(true)} style={styles.btnSecondary}>✏️ Edit Profile</button>
                )}
              </div>

              {isEditingProfile ? (
                <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div>
                    <label style={styles.label}>Full Name</label>
                    <input type="text" style={styles.input} value={profileData.fullName} onChange={e => setProfileData({...profileData, fullName: e.target.value})} required />
                  </div>
                  <div>
                    <label style={styles.label}>Email Address</label>
                    <input type="email" style={styles.input} value={profileData.email} onChange={e => setProfileData({...profileData, email: e.target.value})} required />
                  </div>
                  <div>
                    <label style={styles.label}>Farm Area (Acres)</label>
                    <input type="number" style={styles.input} value={profileData.area} onChange={e => setProfileData({...profileData, area: e.target.value})} />
                  </div>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button type="submit" style={styles.btnGreen}>Save Changes</button>
                    <button type="button" onClick={() => setIsEditingProfile(false)} style={styles.btnSecondary}>Cancel</button>
                  </div>
                </form>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={styles.profileDetail}><span style={styles.detailLabel}>Full Name:</span><span style={styles.detailValue}>{profileData.fullName}</span></div>
                  <div style={styles.profileDetail}><span style={styles.detailLabel}>Email Address:</span><span style={styles.detailValue}>{profileData.email || 'Not provided'}</span></div>
                  <div style={styles.profileDetail}><span style={styles.detailLabel}>Total Farm Area:</span><span style={styles.detailValue}>{profileData.area || '0'} Acres</span></div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};



// --- CSS STYLES ---
const styles = {
  wrapper: { display: 'flex', height: '100vh', fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", backgroundImage: `url('https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1920&q=80')`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' },
  sidebar: { width: '250px', backgroundColor: '#064e3b', color: 'white', padding: '20px', boxShadow: '4px 0 15px rgba(0,0,0,0.2)', zIndex: 10 },
  navItem: { padding: '15px', cursor: 'pointer', borderRadius: '8px', marginBottom: '5px', transition: '0.2s' },
  activeNav: { padding: '15px', cursor: 'pointer', borderRadius: '8px', backgroundColor: '#166534', marginBottom: '5px', fontWeight: 'bold' },
  exitBtn: { marginTop: '50px', background: 'rgba(248, 113, 113, 0.1)', border: '1px solid #f87171', color: '#f87171', padding: '12px', width: '100%', cursor: 'pointer', borderRadius: '8px', fontWeight: 'bold' },
  main: { flex: 1, overflowY: 'auto', backgroundColor: 'transparent' },
  header: { background: 'rgba(255, 255, 255, 0.95)', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
  badge: { width: '45px', height: '45px', borderRadius: '50%', background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', fontWeight: 'bold' },
  grid: { display: 'flex', gap: '25px', flexWrap: 'wrap' },
  statCard: { flex: 1, minWidth: '200px', background: 'rgba(255, 255, 255, 0.95)', padding: '25px', borderRadius: '12px', boxShadow: '0 8px 20px rgba(0,0,0,0.08)' },
  cardLabel: { margin: 0, color: '#6b7280', fontSize: '0.9rem', fontWeight: 'bold', textTransform: 'uppercase' },
  card: { background: 'rgba(255, 255, 255, 0.95)', padding: '30px', borderRadius: '12px', boxShadow: '0 8px 20px rgba(0,0,0,0.08)' },
  row: { display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '20px' },
  input: { flex: 1, minWidth: '130px', padding: '12px', border: '1px solid #d1d5db', borderRadius: '8px', outline: 'none', width: '100%', boxSizing: 'border-box' },
  label: { display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151', fontSize: '0.9rem' },
  btnRed: { background: '#ef4444', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  btnGreen: { background: '#10b981', color: 'white', border: 'none', padding: '12px 25px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  btnSecondary: { background: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  profileDetail: { display: 'flex', paddingBottom: '10px', borderBottom: '1px solid #f0f0f0' },
  detailLabel: { width: '150px', color: '#6b7280', fontWeight: 'bold' },
  detailValue: { color: '#111827', fontWeight: '500' },
  
  // Table Styles
  tableContainer: { marginTop: '10px', overflowY: 'auto', maxHeight: '250px', borderTop: '1px solid #e2e8f0' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95rem' },
  th: { padding: '12px 10px', color: '#64748b', borderBottom: '2px solid #e2e8f0', position: 'sticky', top: 0, background: 'rgba(255, 255, 255, 0.95)' },
  td: { padding: '12px 10px', borderBottom: '1px solid #f1f5f9', color: '#334155' },
  deleteBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', padding: '5px', borderRadius: '4px', transition: 'background 0.2s' },

  // Chat Styles
  chatBox: { flex: 1, padding: '20px', overflowY: 'auto', background: '#fff', display: 'flex', flexDirection: 'column' },
  chatBubble: { padding: '12px 18px', maxWidth: '70%', lineHeight: '1.5', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' },
  chatInputArea: { display: 'flex', padding: '15px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', gap: '10px' },
  chatInput: { flex: 1, padding: '12px 15px', borderRadius: '25px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem' },
  btnSend: { background: '#166534', color: 'white', border: 'none', padding: '10px 25px', borderRadius: '25px', cursor: 'pointer', fontWeight: 'bold' }
};

export default Dashboard;