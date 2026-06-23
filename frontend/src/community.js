import React, { useState, useEffect } from 'react';

export default function Community({ currentUser }) {
  const [activeTab, setActiveTab] = useState('feed'); // 'feed', 'discover', 'profile', 'messages'
  
  // States for different tabs
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState("");
  
  const [profileData, setProfileData] = useState({ stats: { followers: [], following: [] }, posts: [] });
  const [discoverUsers, setDiscoverUsers] = useState([]);
  
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [chatUser, setChatUser] = useState("Farmer_Rajesh");

  // --- THE FIX: Robust username check ---
  // If currentUser exists AND has a name that isn't empty, use it. Otherwise, use "New Farmer"
  const username = (currentUser && currentUser.name && currentUser.name.trim() !== "") 
                   ? currentUser.name 
                   : "New Farmer";

  // --- 1. CRASH-PROOF DATA FETCHING ---
  useEffect(() => {
    if (activeTab === 'feed') {
      fetch("http://127.0.0.1:8001/posts")
        .then(res => res.json())
        .then(data => setPosts(Array.isArray(data) ? data : []))
        .catch(err => console.error("Feed error:", err));
        
    } else if (activeTab === 'profile') {
      fetch(`http://127.0.0.1:8001/profile/${username}`)
        .then(res => res.json())
        .then(data => setProfileData(data))
        .catch(err => console.error("Profile error:", err));
        
    } else if (activeTab === 'messages') {
      fetch(`http://127.0.0.1:8001/messages/${username}`)
        .then(res => res.json())
        .then(data => setMessages(Array.isArray(data) ? data : []))
        .catch(err => console.error("Message error:", err));
        
    } else if (activeTab === 'discover') {
      fetch("http://127.0.0.1:8001/users")
        .then(res => res.json())
        .then(data => setDiscoverUsers(Array.isArray(data) ? data : []))
        .catch(err => console.error("Discover error:", err));
    }
  }, [activeTab, username]);

  // --- 2. ACTION HANDLERS ---
  const handlePost = () => {
    if (!newPost) return;
    fetch("http://127.0.0.1:8001/create-post", {
      method: "POST", 
      headers: { "Content-Type": "application/json" }, 
      body: JSON.stringify({ author: username, content: newPost })
    })
    .then(res => res.json())
    .then(data => { 
      setPosts([data, ...posts]); 
      setNewPost(""); 
    })
    .catch(err => alert("Server offline. Could not post."));
  };

  const handleSendMessage = () => {
    if (!newMsg) return;
    fetch("http://127.0.0.1:8001/send-message", {
      method: "POST", 
      headers: { "Content-Type": "application/json" }, 
      body: JSON.stringify({ sender: username, receiver: chatUser, text: newMsg })
    })
    .then(res => res.json())
    .then(data => { 
      setMessages([...messages, data]); 
      setNewMsg(""); 
    })
    .catch(err => alert("Server offline. Could not send message."));
  };

  const handleFollow = (targetUser) => {
    fetch("http://127.0.0.1:8001/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ current_user: username, target_user: targetUser })
    })
    .then(res => res.json())
    .then(() => {
      alert(`✅ You are now following ${targetUser}!`);
      // Refresh the discover list
      fetch("http://127.0.0.1:8001/users")
        .then(res => res.json())
        .then(data => setDiscoverUsers(Array.isArray(data) ? data : []));
    })
    .catch(err => alert("Server offline. Could not follow user."));
  };

  // --- 3. RENDER UI ---
  return (
    <div style={styles.container}>
      <h2 style={{color: '#064e3b', marginBottom: '20px'}}>👥 Community Hub</h2>
      
      {/* Sub-Navigation */}
      <div style={styles.navRow}>
        <button onClick={() => setActiveTab('feed')} style={activeTab === 'feed' ? styles.activeBtn : styles.navBtn}>📰 Feed</button>
        <button onClick={() => setActiveTab('discover')} style={activeTab === 'discover' ? styles.activeBtn : styles.navBtn}>🔍 Discover</button>
        <button onClick={() => setActiveTab('profile')} style={activeTab === 'profile' ? styles.activeBtn : styles.navBtn}>👤 Profile</button>
        <button onClick={() => setActiveTab('messages')} style={activeTab === 'messages' ? styles.activeBtn : styles.navBtn}>💬 Messages</button>
      </div>

      {/* --- FEED TAB --- */}
      {activeTab === 'feed' && (
        <div>
          <div style={styles.postBox}>
            <textarea placeholder="Ask a question or share an update..." value={newPost} onChange={(e) => setNewPost(e.target.value)} style={styles.input} />
            <button onClick={handlePost} style={styles.btnGreen}>Post to Community</button>
          </div>
          {posts.map((post, i) => (
            <div key={i} style={styles.card}>
              <div style={{display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px'}}>
                <div style={styles.miniAvatar}></div>
                <b>{post.author}</b>
              </div>
              <p>{post.content}</p>
              <small style={{color: '#64748b', display: 'block', marginTop: '10px'}}>❤️ {post.likes} Likes</small>
            </div>
          ))}
        </div>
      )}

      {/* --- DISCOVER TAB --- */}
      {activeTab === 'discover' && (
        <div>
          <h3 style={{marginBottom: '15px'}}>Connect with Farmers</h3>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px'}}>
            {discoverUsers.filter(u => u.username !== username).map((user, i) => (
              <div key={i} style={{...styles.card, display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 0}}>
                <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
                   <div style={styles.miniAvatar}></div>
                   <div>
                     <b style={{display: 'block'}}>{user.username}</b>
                     <small style={{color: '#64748b'}}>{user.followers} Followers</small>
                   </div>
                </div>
                <button onClick={() => handleFollow(user.username)} style={styles.followBtn}>+ Follow</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- PROFILE TAB --- */}
      {activeTab === 'profile' && (
        <div style={styles.card}>
          <div style={{textAlign: 'center', padding: '20px', borderBottom: '1px solid #e2e8f0'}}>
            <div style={styles.bigAvatar}></div>
            <h3>{username}</h3>
            <div style={{display: 'flex', justifyContent: 'center', gap: '30px', marginTop: '10px'}}>
              <div><h2 style={{margin: 0}}>{profileData.stats?.followers?.length || 0}</h2><small>Followers</small></div>
              <div><h2 style={{margin: 0}}>{profileData.stats?.following?.length || 0}</h2><small>Following</small></div>
              <div><h2 style={{margin: 0}}>{profileData.posts?.length || 0}</h2><small>Posts</small></div>
            </div>
          </div>
          <h4 style={{marginTop: '20px'}}>Your Recent Posts</h4>
          {profileData.posts && profileData.posts.length > 0 ? profileData.posts.map((post, i) => (
            <div key={i} style={{padding: '10px', background: '#f8fafc', margin: '10px 0', borderRadius: '8px'}}>
              <p style={{margin: 0}}>{post.content}</p>
            </div>
          )) : <p style={{color: '#64748b'}}>You haven't posted anything yet.</p>}
        </div>
      )}

      {/* --- MESSAGES TAB --- */}
      {activeTab === 'messages' && (
        <div style={{...styles.card, display: 'flex', height: '400px', padding: 0, overflow: 'hidden'}}>
          {/* Sidebar */}
          <div style={{width: '30%', background: '#f8fafc', borderRight: '1px solid #e2e8f0', padding: '15px'}}>
            <h4 style={{margin: '0 0 15px 0'}}>Contacts</h4>
            {["Farmer_Rajesh", "Vikram_Singh", "Priya_Agri"].map(contact => (
                <div key={contact} 
                     style={{padding: '10px', background: chatUser === contact ? '#d1fae5' : 'transparent', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'}} 
                     onClick={() => setChatUser(contact)}>
                  {contact}
                </div>
            ))}
          </div>
          {/* Chat Area */}
          <div style={{width: '70%', display: 'flex', flexDirection: 'column'}}>
            <div style={{padding: '15px', background: '#fff', borderBottom: '1px solid #e2e8f0'}}><b>Chat with {chatUser}</b></div>
            <div style={{flex: 1, padding: '15px', overflowY: 'auto', background: '#f1f5f9'}}>
              {messages.filter(m => m.sender === chatUser || m.receiver === chatUser).map((msg, i) => (
                <div key={i} style={{textAlign: msg.sender === username ? 'right' : 'left', marginBottom: '10px'}}>
                  <span style={{
                    background: msg.sender === username ? '#10b981' : '#fff', 
                    color: msg.sender === username ? '#fff' : '#000', 
                    padding: '8px 12px', 
                    borderRadius: '15px', 
                    display: 'inline-block', 
                    border: msg.sender !== username ? '1px solid #e2e8f0' : 'none'
                  }}>
                    {msg.text}
                  </span>
                </div>
              ))}
            </div>
            {/* Input Area */}
            <div style={{padding: '10px', background: '#fff', display: 'flex', gap: '10px', borderTop: '1px solid #e2e8f0'}}>
              <input value={newMsg} onChange={(e) => setNewMsg(e.target.value)} placeholder="Type a message..." style={{...styles.input, marginBottom: 0}} />
              <button onClick={handleSendMessage} style={{...styles.btnGreen, padding: '10px 20px'}}>Send</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- 4. STYLES ---
const styles = {
  container: { maxWidth: '900px', margin: '0 auto', width: '100%' },
  navRow: { display: 'flex', gap: '10px', marginBottom: '20px' },
  navBtn: { padding: '10px 20px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 'bold', color: '#475569' },
  activeBtn: { padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#166534', cursor: 'pointer', fontWeight: 'bold', color: '#fff' },
  card: { background: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '15px' },
  postBox: { background: '#fff', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px' },
  input: { width: '100%', borderRadius: '8px', border: '1px solid #cbd5e1', padding: '10px', marginBottom: '10px', boxSizing: 'border-box', fontFamily: 'inherit' },
  btnGreen: { background: '#10b981', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  bigAvatar: { width: '80px', height: '80px', borderRadius: '50%', background: '#4ade80', margin: '0 auto 10px auto' },
  miniAvatar: { width: '40px', height: '40px', borderRadius: '50%', background: '#10b981' },
  followBtn: { background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', color: '#0f172a' }
};