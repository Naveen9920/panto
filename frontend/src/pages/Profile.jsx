import { useEffect, useState } from 'react';

function Profile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/profile', {
      credentials: 'include'
    })
      .then(res => res.json())
      .then(data => setProfile(data))
      .catch(() => setError('Failed to load profile'));
  }, []);

  const handleLogout = async () => {
    try {
      const res = await fetch('http://localhost:5000/auth/logout', {
        method: 'GET',
        credentials: 'include',
      });

      const data = await res.json();
      if (data.success) {
        window.location.href = 'http://localhost:5173/';
      } else {
        alert('Logout failed');
      }
    } catch (err) {
      console.error('Logout error:', err);
      alert('Logout failed');
    }
  };

  if (error) return <div style={styles.container}><p style={styles.error}>{error}</p></div>;
  if (!profile) return <div style={styles.container}><p>Loading...</p></div>;

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>👤 Profile</h2>

      <div style={styles.card}>
        <p><strong>Name:</strong> {profile.username}</p>
        <p><strong>Email:</strong> {profile.email || 'N/A'}</p>
        <p><strong>Total Repositories:</strong> {profile.totalRepos}</p>
        <p><strong>Auto Review Enabled:</strong> {profile.autoReviewEnabled}</p>

        <button onClick={handleLogout} style={styles.logoutBtn}>🚪 Logout</button>
      </div>
    </div>
  );
}

const styles = {
  container: {
  backgroundColor: 'black',
  color: 'white', // add this to ensure text is visible
  padding: '20px',
  width: '280px',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  textAlign: 'left',
},
  title: {
    fontSize: '26px',
    marginBottom: '20px',
  },
 Card: {
  backgroundColor: 'black',
  color: 'white', // add this to ensure text is visible
  padding: '20px',
  width: '280px',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  textAlign: 'left',
},
  logoutBtn: {
    marginTop: '20px',
    padding: '10px 20px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  error: {
    color: 'red',
  },
};

export default Profile;
