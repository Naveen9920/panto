import { useEffect, useState } from 'react';
import Back from '../components/Back';
import { Link } from 'react-router-dom';

function RepoPage() {
  const [repos, setRepos] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/api/repos', {
      credentials: 'include',
    })
      .then(res => res.json())
      .then(data => setRepos(data))
      .catch(err => {
        console.error('Failed to load repos:', err);
        setError('Failed to load repositories.');
      });
  }, []);

  const toggleAutoReview = async (repo) => {
    const updated = !repo.isEnabled;

    try {
      const res = await fetch('http://localhost:5000/api/repos/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          repoId: repo.id,
          repoName: repo.name,
          enable: updated
        })
      });

      const result = await res.json();

      if (!res.ok || result.error) {
        throw new Error(result.error || 'Toggle failed');
      }

      // Update local state
      setRepos(prev =>
        prev.map(r =>
          r.id === repo.id ? { ...r, isEnabled: updated } : r
        )
      );
    } catch (err) {
      console.error('Toggle error:', err);
      alert('❌ Failed to toggle Auto Review. Try again.');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>📁 Your Repositories</h2>
        <div>
          <Link to="/profile" style={styles.navLink}>👤 Profile</Link>
          &nbsp; | &nbsp;
          <Back />
        </div>
      </div>

      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.repoList}>
        {repos.map(repo => (
          <div key={repo.id} style={styles.repoCard}>
            <Link to={`/repo/${repo.id}`} style={styles.repoName}>
              <strong>{repo.name}</strong>
            </Link>
            <p>⭐ <strong>{repo.stars}</strong></p>
            <p>Branch: <strong>{repo.default_branch}</strong></p>
            <label>
              Auto Review:{' '}
              <input
                type="checkbox"
                checked={repo.isEnabled}
                onChange={() => toggleAutoReview(repo)}
              />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '40px',
    fontFamily: 'Arial, sans-serif',
    backgroundColor: '#f2f2f2',
    minHeight: '100vh',
  },
  header: {
    marginBottom: '30px',
    textAlign: 'center',
  },
  title: {
    fontSize: '28px',
    marginBottom: '10px',
  },
  navLink: {
    textDecoration: 'none',
    color: '#007bff',
    fontWeight: 'bold',
  },
  repoList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
    justifyContent: 'center',
  },
 repoCard: {
  backgroundColor: 'black',
  color: 'white', // add this to ensure text is visible
  padding: '20px',
  width: '280px',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  textAlign: 'left',
},
  repoName: {
    fontSize: '18px',
    color: '#333',
    textDecoration: 'none',
  },
  error: {
    color: 'red',
    textAlign: 'center',
    marginBottom: '20px',
  },
};

export default RepoPage;
