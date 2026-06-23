import React, { useState } from 'react';

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);

  const styles = {
    wrapper: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundImage: `linear-gradient(rgba(6, 78, 59, 0.65), rgba(15, 23, 42, 0.85)), url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=80')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
    },
    card: {
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(10px)',
      padding: '40px',
      borderRadius: '20px',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
      width: '90%',
      maxWidth: '400px',
      textAlign: 'center',
    },
    logo: {
      fontSize: '2.5rem',
      color: '#064e3b',
      margin: '0 0 5px 0',
      fontWeight: '800',
      letterSpacing: '-1px'
    },
    tagline: {
      color: '#64748b',
      fontSize: '0.95rem',
      marginBottom: '30px',
      fontWeight: '500'
    },
    input: {
      width: '100%',
      padding: '14px',
      marginBottom: '15px',
      border: '2px solid #e2e8f0',
      borderRadius: '10px',
      boxSizing: 'border-box',
      fontSize: '1rem',
      outline: 'none',
      transition: 'border-color 0.2s',
    },
    button: {
      width: '100%',
      padding: '14px',
      background: '#10b981',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      fontSize: '1.1rem',
      fontWeight: 'bold',
      cursor: 'pointer',
      marginTop: '10px',
      boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.3)',
      transition: 'transform 0.1s, background 0.3s'
    },
    footerText: {
      marginTop: '25px',
      color: '#475569',
      fontSize: '0.9rem'
    },
    link: {
      color: '#059669',
      fontWeight: 'bold',
      cursor: 'pointer',
      textDecoration: 'none'
    }
  };

  // --- THE FIX: Correct Function Name and Data Extraction ---
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Grab the email (always present)
    const newUserEmail = e.target.emailInput.value;

    // Grab the name (only exists if they are on the "Sign Up" screen)
    let newUserName = ""; 
    if (!isLogin && e.target.nameInput) {
        newUserName = e.target.nameInput.value;
    }

    // Send this EXACT data back to App.js
    onLogin({
        name: newUserName,
        email: newUserEmail
    });
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h1 style={styles.logo}>🌱 AgriSmart</h1>
        <p style={styles.tagline}>Empowering modern agriculture.</p>

        {/* Form triggers handleSubmit */}
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <input 
              name="nameInput" /* <-- ADDED NAME ATTRIBUTE */
              type="text" 
              placeholder="Full Name" 
              required 
              style={styles.input}
              onFocus={(e) => e.target.style.borderColor = '#10b981'}
              onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
            />
          )}
          
          <input 
            name="emailInput" /* <-- ADDED NAME ATTRIBUTE */
            type="email" 
            placeholder="Email Address" 
            required 
            style={styles.input}
            onFocus={(e) => e.target.style.borderColor = '#10b981'}
            onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
          />
          
          <input 
            name="passwordInput"
            type="password" 
            placeholder="Password" 
            required 
            style={styles.input}
            onFocus={(e) => e.target.style.borderColor = '#10b981'}
            onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
          />
          
          <button 
            type="submit" 
            style={styles.button}
            onMouseOver={(e) => e.target.style.background = '#059669'}
            onMouseOut={(e) => e.target.style.background = '#10b981'}
          >
            {isLogin ? 'Sign In to Dashboard' : 'Create Farmer Account'}
          </button>
        </form>

        <p style={styles.footerText}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span 
            style={styles.link} 
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Sign up" : "Log in"}
          </span>
        </p>
      </div>
    </div>
  );
}