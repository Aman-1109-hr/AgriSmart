import React from 'react';

const Mills = ({ profileLocation }) => {
  // Mock data for mills
  const availableMills = [
    { id: 1, name: "Haryana Agro Mills", location: "Rewari", crops: "Wheat, Mustard", price: "₹2,275/qtl", distance: "12 km" },
    { id: 2, name: "Kisan Trading Co.", location: "Rewari", crops: "Bajra, Cotton", price: "₹5,400/qtl", distance: "8 km" },
    { id: 3, name: "Rohtak Rice Buyers", location: "Rohtak", crops: "Rice (Basmati)", price: "₹3,100/qtl", distance: "65 km" }
  ];

  const sortedMills = [...availableMills].sort((a, b) => {
    if (a.location.toLowerCase() === profileLocation.toLowerCase()) return -1;
    return 1;
  });

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ color: '#0f172a' }}>🏭 Crop Buyers & Mills</h2>
        <p style={{ color: '#64748b' }}>Showing buyers near: <strong>{profileLocation}</strong></p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {sortedMills.map(mill => (
          <div key={mill.id} style={{ padding: '20px', borderRadius: '12px', background: '#fff', borderTop: mill.location.toLowerCase() === profileLocation.toLowerCase() ? '5px solid #10b981' : '5px solid #cbd5e1' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>{mill.name}</h3>
            <p style={{ margin: '5px 0' }}>📍 Location: {mill.location} ({mill.distance})</p>
            <p style={{ margin: '5px 0' }}>🌾 Buying: {mill.crops}</p>
            <p style={{ margin: '5px 0', fontWeight: 'bold' }}>💰 Rate: {mill.price}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Mills;