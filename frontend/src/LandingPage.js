import React from 'react';

const LandingPage = ({ onGetStarted }) => {
  return (
    <div style={{ fontFamily: 'sans-serif', color: '#333', backgroundColor: '#f9fafb' }}>
      {/* NAVBAR */}
      <nav style={styles.nav}>
        <h2 style={{ color: '#166534', margin: 0 }}>AgriSmart.AI</h2>
        <button onClick={onGetStarted} style={styles.navBtn}>Get Started</button>
      </nav>

      {/* 1. HERO SECTION: DESCRIBING THE WEBSITE */}
      <header style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.mainTitle}>Your Intelligent Partner in Modern Farming</h1>
          <p style={styles.subTitle}>
            AgriSmart.AI is a comprehensive digital ecosystem designed to empower farmers with 
            <strong> Precision Agriculture</strong>. From analyzing your soil's health to 
            navigating government subsidies, we provide the data-driven tools you need to 
            increase yield and reduce costs.
          </p>
          <div style={styles.heroButtons}>
            <button onClick={onGetStarted} style={styles.primaryBtn}>Analyze Your Soil</button>
            <button style={styles.secondaryBtn}>Explore Subsidies</button>
          </div>
        </div>
      </header>

      {/* 2. CORE FEATURES (HOW IT WORKS) */}
      <section style={styles.aboutSection}>
        <h2 style={styles.sectionTitle}>What does AgriSmart.AI offer?</h2>
        <div style={styles.featureGrid}>
          <div style={styles.featureCard}>
            <h3>🤖 AI Crop Prediction</h3>
            <p>Using advanced Machine Learning, we analyze your soil's NPK, pH, and climate data to recommend the most profitable crops.</p>
          </div>
          <div style={styles.featureCard}>
            <h3>📺 Interactive Video Guides</h3>
            <p>Get a complete digital roadmap from sowing to harvesting with high-quality Hindi video tutorials specific to your recommended crop.</p>
          </div>
          <div style={styles.featureCard}>
            <h3>💰 Subsidy & Insurance Hub</h3>
            <p>Access a categorized database of Government schemes, solar pump subsidies, and crop insurance policies in one click.</p>
          </div>
        </div>
      </section>

      {/* 3. SUBSIDY CATEGORIES (Previously created) */}
      {/* ... Your subsidy categories code here ... */}

      <footer style={styles.footer}>
        <p>© 2026 AgriSmart.AI | </p>
      </footer>
    </div>
  );
};

const styles = {
  nav: { display: 'flex', justifyContent: 'space-between', padding: '15px 10%', background: '#fff', alignItems: 'center', borderBottom: '1px solid #eee', position: 'sticky', top: 0, zIndex: 100 },
  navBtn: { background: '#166534', color: 'white', padding: '10px 25px', borderRadius: '5px', cursor: 'pointer', border: 'none', fontWeight: 'bold' },
  hero: { 
    padding: '100px 10%', 
    background: 'linear-gradient(rgba(240, 253, 244, 0.9), rgba(220, 252, 231, 0.9)), url("https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=1920&q=80")', 
    backgroundSize: 'cover',
    textAlign: 'center' 
  },
  hero: { 
    flex: .5,
    position: 'relative',
    // High-quality agricultural background image
    backgroundImage: `url('https://i.pinimg.com/originals/2b/90/b7/2b90b75c737128ef4748d41d627c402f.jpg')`, 
    backgroundSize: '',
    backgroundPosition: 'center',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  heroContent: { maxWidth: '800px', margin: '0 auto' },
  mainTitle: { fontSize: '3.5rem', color: '#14c331', marginBottom: '20px', lineHeight: '1.1' },
  subTitle: { fontSize: '1.25rem', color: '#fbfdff', marginBottom: '30px', lineHeight: '1.6' },
  heroButtons: { display: 'flex', gap: '15px', justifyContent: 'center' },
  primaryBtn: { background: '#166534', color: 'white', padding: '15px 30px', borderRadius: '8px', border: 'none', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' },
  secondaryBtn: { background: '#fff', color: '#166534', padding: '15px 30px', borderRadius: '8px', border: '2px solid #166534', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer' },
  aboutSection: { padding: '80px 10%', background: '#fff', textAlign: 'center' },
  sectionTitle: { fontSize: '2.2rem', color: '#064e3b', marginBottom: '50px' },
  featureGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' },
  featureCard: { padding: '40px', borderRadius: '20px', background: '#f8fafc', border: '1px solid #e2e8f0', textAlign: 'left' },
  footer: { textAlign: 'center', padding: '40px', background: '#064e3b', color: '#fff' }
};

export default LandingPage;