import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

function RepoDetails() {
  const { id } = useParams();
  const [repo, setRepo] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`http://localhost:5000/api/repos/${id}`, {
      credentials: 'include'
    })
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch repo');
        }
        return res.json();
      })
      .then(data => setRepo(data))
      .catch(err => setError(err.message));
  }, [id]);

  if (error) return <div style={styles.container}><p style={styles.error}>Error: {error}</p></div>;
  if (!repo) return <div style={styles.container}><p>Loading...</p></div>;

  return (
    <div style={styles.container}>
      <Link to="/dashboard" style={styles.backLink}>← Back to Dashboard</Link>
      <h2 style={styles.title}>📂 Repository Details</h2>

      <div style={styles.card}>
        <p><strong>Name:</strong> {repo.name}</p>
        <p><strong>Stars:</strong> {repo.stars}</p>
        <p><strong>Default Branch:</strong> {repo.defaultBranch}</p>
        <p><strong>Auto Review Enabled:</strong> {repo.isEnabled ? '✅ Yes' : '❌ No'}</p>
        <p><strong>Total Lines of Code:</strong> {repo.linesOfCode ?? 'N/A'}</p>
      </div>
    </div>
  );
}

const styles = {
container: {
  padding: '40px',
  backgroundColor: '#FFD700', // Gold yellow
  color: '#000',              // Black text for contrast
  minHeight: '100vh',
  fontFamily: 'Arial, sans-serif'
},
  backLink: {
    textDecoration: 'none',
    color: '#007bff',
    fontWeight: 'bold',
    display: 'inline-block',
    marginBottom: '20px'
  },
  title: {
    fontSize: '26px',
    marginBottom: '20px'
  },
 card: {
  backgroundColor: 'black',
  color: 'white', // add this to ensure text is visible
  padding: '20px',
  width: '280px',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  textAlign: 'left',
},
  error: {
    color: 'red'
  }
};

export default RepoDetails;
