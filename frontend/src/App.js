import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import Auth from './Auth';
import { getLiveWeather } from './WeatherService';
import AgriDoctor from './AgriDoctor';
import AIChat from './AIChat'; // <--- Correctly imported here!
import CropPredictor from './CropPredictor';
// --- IMAGES ---
import tractorimg from './images/tractor.jpg';
import droneImg from './images/drone.jpg';
import solarImg from './images/solarpump.jpg';
import seedDrillImg from './images/seeddrill.jpg';
import rotavatorImg from './images/rotavator.jpg';
import harvesterImg from './images/harvester.jpg';
import brushImg from './images/brushcutter.jpg';
import tillerImg from './images/powertiller.jpg';

export default function AgriSmart() {
  const [isLogged, setIsLogged] = useState(false);
  const [tab, setTab] = useState('home');
  
  const [user, setUser] = useState({ 
    name: '', email: '', age: '', phone: '',
    area: '', state: 'Haryana', district: '', village: '',
    profilePic: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'
  });

  const [weather, setWeather] = useState({
    temp: "--", city: "Detecting...", desc: "Loading...", humidity: "--", wind: "--", icon: "01d"
  });

  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const getUniqueKey = (userData) => userData.email || userData.name || "guest_farmer";

  // --- WEATHER LOGIC ---
  useEffect(() => {
    const updateWeather = async () => {
      const cityToFetch = user.district || user.village || "Hisar";
      if (isLogged) {
        const data = await getLiveWeather(cityToFetch);
        if (data) setWeather(data);
      }
    };
    updateWeather();
  }, [user.district, user.village, isLogged]);

  useEffect(() => {
    const session = localStorage.getItem('agri_session');
    if (session) {
      const userData = JSON.parse(session);
      setUser(userData);
      setIsLogged(true);
      const savedRecords = localStorage.getItem(`records_${getUniqueKey(userData)}`);
      setRecords(savedRecords ? JSON.parse(savedRecords) : []);
    }
  }, []);

  const deleteRecord = (id) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      const updatedRecords = records.filter(r => r.id !== id);
      setRecords(updatedRecords);
      localStorage.setItem(`records_${getUniqueKey(user)}`, JSON.stringify(updatedRecords));
    }
  };

  const getFinancialSummary = () => {
    const summary = {};
    records.forEach(r => {
      const date = new Date(r.date);
      const monthYear = date.toLocaleString('default', { month: 'long', year: 'numeric' });
      if (!summary[monthYear]) {
        summary[monthYear] = { income: 0, expense: 0, net: 0 };
      }
      if (r.type === 'sale') summary[monthYear].income += r.amount;
      else summary[monthYear].expense += r.amount;
      summary[monthYear].net = summary[monthYear].income - summary[monthYear].expense;
    });
    return Object.entries(summary).reverse();
  };

  const financialSummary = getFinancialSummary();

  const filteredRecords = records.filter(r => 
    r.item.toLowerCase().includes(searchTerm.toLowerCase()) || (r.date && r.date.includes(searchTerm))
  );

  const addRecord = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const newEntry = {
      id: Date.now(),
      date: data.get('date'),
      item: data.get('item'),
      amount: parseFloat(data.get('amount')),
      type: data.get('type')
    };
    const updatedRecords = [...records, newEntry];
    setRecords(updatedRecords);
    localStorage.setItem(`records_${getUniqueKey(user)}`, JSON.stringify(updatedRecords));
    e.target.reset();
  };

  const totalIncome = records.filter(r => r.type === 'sale').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = records.filter(r => r.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
  const netProfit = totalIncome - totalExpense;
  const chartData = [{ name: 'Overview', Income: totalIncome, Expense: totalExpense }];

  // --- INTELLIGENT WEATHER ALERTS LOGIC ---
  const getWeatherAlert = () => {
    const desc = weather.desc.toLowerCase();
    const windSpeed = parseFloat(weather.wind) || 0;

    if (desc.includes("storm") || desc.includes("thunder") || windSpeed > 30) {
      return { type: "danger", message: "⚠️ HIGH STORM ALERT: Secure loose equipment and livestock. High winds expected." };
    } else if (desc.includes("rain") || desc.includes("drizzle") || desc.includes("shower")) {
      return { type: "warning", message: "🌧️ HEAVY RAINFALL ALERT: Postpone spraying fertilizers/pesticides today." };
    } else if (weather.temp !== "--" && parseFloat(weather.temp) > 40) {
      return { type: "warning", message: "🔥 EXTREME HEAT: Ensure adequate irrigation to prevent crop heat stress." };
    }
    return null; 
  };

  const activeAlert = getWeatherAlert();

  const equipmentList = [
    { name: "Mahindra Tractor", img: tractorimg, use: "Heavy plowing.", link: "https://www.mahindratractor.com/" },
    { name: "Agriculture Drone", img: droneImg, use: "Pesticide spraying.", link: "https://www.garudaaerospace.com/agriculture-drones" },
    { name: "Solar Water Pump", img: solarImg, use: "Irrigation.", link: "https://www.tatapower.com/products-and-services/solar-pumps/" },
    { name: "Seed Drill", img: seedDrillImg, use: "Precise sowing.", link: "https://www.fieldking.com/agricultural-implements/seed-drill/" },
    { name: "Power Rotavator", img: rotavatorImg, use: "Soil tilling.", link: "https://www.shaktimanagrotech.com/rotary-tiller-rotavator/" },
    { name: "Combine Harvester", img: harvesterImg, use: "Harvesting.", link: "https://www.sonalika.com/harvesters.html" },
    { name: "Brush Cutter", img: brushImg, use: "Weed trimming.", link: "https://www.hondaindiapower.com/products/brush-cutter" },
    { name: "Power Tiller", img: tillerImg, use: "Compact tilling.", link: "https://www.vsttractors.com/power-tillers" }
  ]; 

  const govtSchemes = [
    { title: "PM-Kisan Samman Nidhi", desc: "Direct income support of ₹6,000 per year.", link: "https://pmkisan.gov.in/" },
    { title: "PM Fasal Bima Yojana (PMFBY)", desc: "Insurance cover against crop failure.", link: "https://pmfby.gov.in/" },
    { title: "Kisan Credit Card (KCC)", desc: "Low-interest loans for cultivation needs.", link: "https://www.myscheme.gov.in/schemes/kcc" },
    { title: "PM-KUSUM Scheme", desc: "60% subsidy for Solar Water Pumps.", link: "https://pmkusum.mnre.gov.in/" },
    { title: "Pashu Kisan Credit Card (Haryana)", desc: "Financial assistance for livestock owners.", link: "https://dahd.nic.in/" },
    { title: "Mera Pani - Meri Virasat", desc: "₹7,000/acre incentive for shifting from Paddy.", link: "http://agriharyana.gov.in/" },
    { title: "Soil Health Card Scheme", desc: "Soil nutrient reports.", link: "https://www.soilhealth.dac.gov.in/" },
    { title: "PM Krishi Sinchayee Yojana", desc: "Subsidies for micro-irrigation.", link: "https://pmksy.gov.in/" },
    { title: "Agri Infrastructure Fund (AIF)", desc: "Financing for post-harvest projects.", link: "https://agriinfra.dac.gov.in/" },
    { title: "Organic Farming Support", desc: "Funding for organic farming clusters.", link: "https://pgsindia-ncof.gov.in/pkvy/index.aspx" }
  ];

  if (!isLogged) {
    return <Auth onLogin={(incomingData) => { 
      const userEmail = incomingData.email;
      const savedProfile = localStorage.getItem(`profile_${userEmail}`);
      let finalUser = savedProfile ? JSON.parse(savedProfile) : { ...user, ...incomingData, name: incomingData.name || "New Farmer" };
      setUser(finalUser); 
      setIsLogged(true); 
      localStorage.setItem('agri_session', JSON.stringify(finalUser));
      localStorage.setItem(`profile_${userEmail}`, JSON.stringify(finalUser));
      const savedRecords = localStorage.getItem(`records_${getUniqueKey(finalUser)}`);
      setRecords(savedRecords ? JSON.parse(savedRecords) : []);
      setTab('home'); 
    }} />;
  }

  return (
    <div style={styles.dashboard}>
      <style>{styles.printMedia}</style>
      <aside style={styles.sidebar} className="no-print">
        <h2 style={{color: '#4ade80', marginBottom: '20px'}}>AgriSmart</h2>
        <div style={styles.profileBox}>
            <img src={user.profilePic} alt="Profile" style={styles.avatar} />
            <p style={{margin:0, fontWeight:'bold'}}>{user.name}</p>
            <p style={{margin:0, opacity:0.8}}>📍 {weather.city}</p>
        </div>
        
        <button onClick={() => setTab('home')} style={tab==='home'?styles.activeTab:styles.tab}>🏠 Dashboard</button>
        <button onClick={() => setTab('ledger')} style={tab==='ledger'?styles.activeTab:styles.tab}>📊 Farm Ledger</button>
        <button onClick={() => setTab('doctor')} style={tab==='doctor'?styles.activeTab:styles.tab}>🩺 AI Doctor</button>
        <button onClick={() => setTab('chat')} style={tab==='chat'?styles.activeTab:styles.tab}>💬 AI Assistant</button>
        
        {/* NEW PREDICTION TAB BUTTON */}
        <button onClick={() => setTab('prediction')} style={tab==='prediction'?styles.activeTab:styles.tab}>🌱 Crop Prediction</button>

        <button onClick={() => setTab('calendar')} style={tab==='calendar'?styles.activeTab:styles.tab}>📅 Crop Calendar</button>
        <button onClick={() => setTab('govt')} style={tab==='govt'?styles.activeTab:styles.tab}>🏛️ Govt Support</button>
        <button onClick={() => setTab('tools')} style={tab==='tools'?styles.activeTab:styles.tab}>⚙️ Farm Tools</button>
        <button onClick={() => setTab('profile')} style={tab==='profile'?styles.activeTab:styles.tab}>👤 Profile Settings</button>
        
        <button onClick={() => { localStorage.removeItem('agri_session'); window.location.reload(); }} style={styles.exit}>Logout</button>
      </aside>
      <main style={styles.content}>
        {tab === 'home' && (
          <div className="no-print">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <h2 style={{ margin: 0, color: '#064e3b' }}>Welcome, {user.name}</h2>
                <p style={{ color: '#64748b' }}>Your farm overview for today.</p>
              </div>

              <div style={styles.weatherCard}>
                <div style={styles.weatherHeader}>
                   <span style={styles.liveIndicator}>● LIVE</span>
                   <span style={styles.locationLabel}>{weather.city.toUpperCase()}</span>
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                   <img src={`http://openweathermap.org/img/wn/${weather.icon}@2x.png`} alt="weather" style={{width: '45px'}} />
                   <div>
                     <h2 style={{margin: 0, fontSize: '1.5rem'}}>{weather.temp}</h2>
                     <p style={styles.weatherDesc}>{weather.desc}</p>
                   </div>
                </div>
                <div style={styles.weatherDetails}>
                  <div style={{flex: 1}}><span style={styles.detailLabel}>HUMIDITY</span><br/><b>{weather.humidity}</b></div>
                  <div style={{flex: 1}}><span style={styles.detailLabel}>WIND</span><br/><b>{weather.wind}</b></div>
                </div>
              </div>
            </div>
            
            {activeAlert && (
              <div style={{
                ...styles.alertBanner, 
                backgroundColor: activeAlert.type === 'danger' ? '#fef2f2' : '#fffbeb',
                borderColor: activeAlert.type === 'danger' ? '#ef4444' : '#f59e0b',
                color: activeAlert.type === 'danger' ? '#b91c1c' : '#b45309'
              }}>
                <h4 style={{ margin: 0, fontSize: '1rem' }}>{activeAlert.message}</h4>
              </div>
            )}

            <div style={styles.row}>
                <div style={{...styles.statCard, background:'#ecfdf5', borderColor: '#d1fae5'}}><h3>₹ {totalIncome}</h3><p>Total Income</p></div>
                <div style={{...styles.statCard, background:'#fef2f2', borderColor: '#fee2e2'}}><h3>₹ {totalExpense}</h3><p>Total Expenses</p></div>
                <div style={{...styles.statCard, background: netProfit >= 0 ? '#ecfdf5' : '#fef2f2', borderColor: netProfit >= 0 ? '#10b981' : '#ef4444'}}><h3>₹ {netProfit}</h3><p>Net Profit/Loss</p></div>
            </div>

            <div style={{...styles.card, height:'320px', marginTop: '20px'}}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name"/><YAxis/><Tooltip/><Legend/><Bar dataKey="Income" fill="#10b981"/><Bar dataKey="Expense" fill="#ef4444"/></BarChart>
                </ResponsiveContainer>
            </div>
          </div>
        )}

        {tab === 'ledger' && (
          <div className="printable-content">
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px'}}>
              <h2 style={{ color: '#064e3b', margin: 0 }}>Farm Financial Statement</h2>
              <button onClick={() => window.print()} style={{...styles.btnGreen, background: '#1e293b'}} className="no-print">📥 Download PDF Report</button>
            </div>

            <div style={{ ...styles.card, marginBottom: '30px', borderLeft: '5px solid #10b981' }}>
              <h4 style={{ marginTop: 0, color: '#166534' }}>📅 Profit & Loss by Month</h4>
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead style={{ background: '#f8fafc' }}>
                    <tr><th>Month / Year</th><th>Total Income</th><th>Total Expense</th><th>Net Result</th></tr>
                  </thead>
                  <tbody>
                    {financialSummary.map(([period, data]) => (
                      <tr key={period}>
                        <td style={styles.td}><b>{period}</b></td>
                        <td style={{ ...styles.td, color: '#10b981' }}>₹{data.income}</td>
                        <td style={{ ...styles.td, color: '#ef4444' }}>₹{data.expense}</td>
                        <td style={{ 
                          ...styles.td, fontWeight: 'bold', 
                          color: data.net >= 0 ? '#10b981' : '#ef4444',
                          background: data.net >= 0 ? '#f0fdf4' : '#fef2f2'
                        }}>{data.net >= 0 ? `Profit: ₹${data.net}` : `Loss: ₹${Math.abs(data.net)}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="no-print">
              <h4>Add New Entry</h4>
              <form onSubmit={addRecord} style={styles.row}>
                <input type="date" name="date" required style={styles.input}/>
                <input name="item" placeholder="Item Name" required style={styles.input}/>
                <input name="amount" type="number" placeholder="Amount" required style={styles.input}/>
                <select name="type" style={styles.input}><option value="expense">Expense</option><option value="sale">Sale</option></select>
                <button type="submit" style={styles.btnGreen}>Save Record</button>
              </form>
              <input placeholder="🔍 Search records..." style={{...styles.input, width: '300px', marginTop: '20px'}} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>

            <div style={styles.tableWrap}>
                <table style={styles.table}>
                    <thead><tr><th>Date</th><th>Item</th><th>Type</th><th>Amount</th><th>Action</th></tr></thead>
                    <tbody>
                        {filteredRecords.slice().reverse().map(r => (
                            <tr key={r.id}>
                                <td style={styles.td}>{r.date}</td>
                                <td style={styles.td}>{r.item}</td>
                                <td style={styles.td}>{r.type}</td>
                                <td style={{...styles.td, color: r.type==='sale'?'#10b981':'#ef4444', fontWeight: 'bold'}}>₹{r.amount}</td>
                                <td style={styles.td}>
                                  <button onClick={() => deleteRecord(r.id)} style={styles.deleteBtn} className="no-print">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
          </div>
        )}
{tab === 'profile' && (
          <div style={styles.card}>
            <div style={{ borderBottom: '2px solid #f1f5f9', marginBottom: '25px', paddingBottom: '10px' }}>
                <h2 style={{ color: '#064e3b', margin: 0 }}>Farmer Profile</h2>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Manage your personal details and farm specifications.</p>
            </div>

            <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
              <div style={{ flex: '1', minWidth: '250px', textAlign: 'center', borderRight: '1px solid #f1f5f9', paddingRight: '20px' }}>
                <img src={user.profilePic} alt="Profile" style={styles.profilePreview} />
                
                {/* NEW: Device Upload Logic */}
                <div style={{ marginTop: '15px' }}>
                    <input 
                      type="file" 
                      accept="image/*" 
                      id="profileUpload" 
                      style={{ display: 'none' }} 
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setUser({ ...user, profilePic: reader.result });
                          };
                          reader.readAsDataURL(file);
                        }
                      }} 
                    />
                    <button 
                      onClick={() => document.getElementById('profileUpload').click()}
                      style={{ ...styles.btnGreen, background: '#1e293b', width: '100%', marginBottom: '10px' }}
                    >
                      📷 Upload from Device
                    </button>
                    
                    <label style={styles.label}>Or Paste Image URL</label>
                    <input 
                      type="text" 
                      value={user.profilePic.startsWith('data:') ? 'Local Image Uploaded' : user.profilePic} 
                      style={styles.input} 
                      onChange={(e) => setUser({ ...user, profilePic: e.target.value })} 
                    />
                </div>
              </div>

              <div style={{ flex: '2', minWidth: '300px' }}>
                <div style={styles.row}>
                    <div style={{ flex: 1 }}>
                      <label style={styles.label}>Full Name</label>
                      <input value={user.name} onChange={e => setUser({ ...user, name: e.target.value })} style={styles.input} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={styles.label}>Phone Number</label>
                      <input type="tel" value={user.phone} onChange={e => setUser({ ...user, phone: e.target.value })} style={styles.input} />
                    </div>
                </div>
                <div style={styles.row}>
                    <div style={{ flex: 1 }}>
                      <label style={styles.label}>District</label>
                      <input value={user.district} onChange={e => setUser({ ...user, district: e.target.value })} style={styles.input} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={styles.label}>Farm Area (Acres)</label>
                      <input type="number" value={user.area} onChange={e => setUser({ ...user, area: e.target.value })} style={styles.input} />
                    </div>
                </div>
                <button onClick={() => { 
                  localStorage.setItem('agri_session', JSON.stringify(user)); 
                  localStorage.setItem(`profile_${user.email}`, JSON.stringify(user)); 
                  alert('✅ Profile Saved'); 
                }} style={{...styles.btnGreen, width: '100%', marginTop: '20px'}}>Save All Changes</button>
              </div>
            </div>
          </div>
        )}
        {tab === 'calendar' && (
          <div>
            <h2 style={{color: '#064e3b'}}>📅 Seasonal Crop Calendar</h2>
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginTop: '20px'}}>
              {[
                { season: "Kharif (July - Oct)", crops: "Rice, Maize, Cotton", color: "#fef3c7" },
                { season: "Rabi (Oct - March)", crops: "Wheat, Mustard, Barley", color: "#dcfce7" },
                { season: "Zaid (March - June)", crops: "Cucumber, Watermelon", color: "#e0f2fe" }
              ].map((s, i) => (
                <div key={i} style={{...styles.card, background: s.color, border: 'none', textAlign: 'center'}}>
                  <h3 style={{color: '#166534'}}>{s.season}</h3>
                  <p style={{fontWeight: 'bold'}}>{s.crops}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'govt' && (
          <div>
            <div style={{ borderBottom: '2px solid #f1f5f9', marginBottom: '20px', paddingBottom: '10px' }}>
                <h2 style={{ color: '#064e3b', margin: 0 }}>Government Support Portal</h2>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Direct links to official subsidies and welfare schemes.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
               {govtSchemes.map((s, i) => (
                  <div key={i} style={{ ...styles.card, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <h4 style={{ color: '#166534', marginTop: 0 }}>{s.title}</h4>
                        <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '1.5' }}>{s.desc}</p>
                      </div>
                      <a href={s.link} target="_blank" rel="noreferrer" style={{ ...styles.link, fontSize: '0.9rem', marginTop: '10px', display: 'inline-block' }}>
                        Apply Online & View Details →
                      </a>
                  </div>
               ))}
            </div>
          </div>
        )}

        {tab === 'tools' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              {equipmentList.map((tool, i) => (
                  <div key={i} style={styles.card}>
                      <img src={tool.img} alt={tool.name} style={styles.toolImg} />
                      <h4 style={{ margin: '15px 0 5px 0', color: '#166534' }}>{tool.name}</h4>
                      <p style={{ fontSize: '0.85rem' }}><b>Use:</b> {tool.use}</p>
                      <button style={{ ...styles.btnGreen, width: '100%', marginTop: '15px' }} onClick={() => window.open(tool.link, '_blank')}>Check Availability</button>
                  </div>
              ))}
          </div>
        )}

        {tab === 'doctor' && (
          <div className="no-print">
            <AgriDoctor />
          </div>
        )}

        {tab === 'chat' && (
          <div className="no-print">
            <AIChat />
          </div>
        )}

        {/* NEW AI CROP PREDICTION TAB */}
        {tab === 'prediction' && (
          <div className="no-print">
            <CropPredictor user={user} weather={weather} />
          </div>
        )}

      </main>
    </div>
  );
}

const styles = {
  dashboard: { display: 'flex', height: '100vh', background: '#f8fafc', fontFamily: 'sans-serif' },
  sidebar: { width: '240px', background: '#064e3b', color: 'white', padding: '25px', display: 'flex', flexDirection: 'column' },
  profileBox: { padding: '15px 0', borderBottom: '1px solid #166534', marginBottom: '15px', textAlign: 'center' },
  avatar: { width: '60px', height: '60px', borderRadius: '50%', marginBottom: '10px', border: '2px solid #4ade80', objectFit: 'cover' },
  content: { flex: 1, padding: '40px', overflowY: 'auto' },
  card: { padding: '20px', borderRadius: '15px', background: '#fff', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' },
  input: { padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '10px', width: '100%', boxSizing: 'border-box' },
  label: { fontSize: '0.85rem', fontWeight: 'bold', color: '#475569', display: 'block', marginBottom: '5px' },
  btnGreen: { background: '#10b981', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  tab: { width: '100%', padding: '12px', textAlign: 'left', background: 'none', border: 'none', color: 'white', cursor: 'pointer', borderRadius: '8px', marginBottom: '5px', display: 'flex', alignItems: 'center', gap: '8px' },
  activeTab: { width: '100%', padding: '12px', textAlign: 'left', background: '#166534', border: 'none', color: '#4ade80', fontWeight: 'bold', borderRadius: '8px', marginBottom: '5px', display: 'flex', alignItems: 'center', gap: '8px' },
  tableWrap: { background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', marginTop: '20px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  td: { padding: '15px', borderBottom: '1px solid #f1f5f9' },
  statCard: { padding: '20px', borderRadius: '12px', flex: 1, textAlign: 'center', border: '1px solid', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' },
  row: { display: 'flex', gap: '15px', flexWrap: 'wrap' },
  exit: { color: '#fca5a5', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontSize: '14px', marginTop: 'auto', fontWeight: 'bold' },
  toolImg: { width: '100%', height: '180px', objectFit: 'cover', borderRadius: '10px' },
  link: { color: '#3b82f6', textDecoration: 'none', fontWeight: 'bold' },
  weatherCard: { background: 'white', padding: '15px', borderRadius: '16px', border: '1px solid #e2e8f0', width: '260px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' },
  weatherHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '5px' },
  liveIndicator: { fontSize: '0.6rem', color: '#ef4444', background: '#fee2e2', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold' },
  locationLabel: { fontSize: '0.7rem', fontWeight: 'bold', color: '#64748b' },
  weatherDesc: { margin: 0, fontSize: '0.8rem', color: '#475569', textTransform: 'capitalize' },
  weatherDetails: { display: 'flex', marginTop: '10px', borderTop: '1px solid #f1f5f9', paddingTop: '10px' },
  detailLabel: { fontSize: '0.6rem', color: '#94a3b8' },
  profilePreview: { width: '160px', height: '160px', borderRadius: '50%', objectFit: 'cover', border: '5px solid #ecfdf5', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' },
  deleteBtn: { background: '#fee2e2', color: '#ef4444', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8rem' },
  alertBanner: { 
    padding: '15px 20px', 
    borderRadius: '12px', 
    borderLeft: '8px solid', 
    marginBottom: '25px', 
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
    animation: 'pulse 2s infinite' 
  },
  printMedia: `
    @media print {
      .no-print, aside, button, form, input { display: none !important; }
      main { margin: 0 !important; padding: 0 !important; width: 100% !important; }
      .printable-content { display: block !important; width: 100% !important; }
      .card { box-shadow: none !important; border: 1px solid #000 !important; }
    }
  `
};