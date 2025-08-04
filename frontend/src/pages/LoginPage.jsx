import React from 'react';

function LoginPage() {
  const handleGitHubLogin = () => {
    window.location.href = 'http://localhost:5000/auth/github';
  };

  const handleGitLabLogin = () => {
    window.location.href = 'http://localhost:5000/auth/gitlab';
  };

  const handleBitbucketLogin = () => {
    window.location.href = 'http://localhost:5000/auth/bitbucket';
  };

  const containerStyle = {
    display: 'flex',
    height: '100vh',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  };

  const boxStyle = {
    backgroundColor: '#ffffff',
    padding: '40px',
    borderRadius: '10px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    textAlign: 'center',
    width: '300px',
  };

  const buttonStyle = {
    display: 'block',
    width: '100%',
    padding: '10px',
    margin: '10px 0',
    borderRadius: '5px',
    border: 'none',
    color: '#fff',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '16px',
  };

  return (
    <div style={containerStyle}>
      <div style={boxStyle}>
        <h1 style={{ marginBottom: '20px', color: '#1f2937' }}>Panto AI</h1>

        <button
          onClick={handleGitHubLogin}
          style={{ ...buttonStyle, backgroundColor: '#333' }}
        >
          Login with GitHub
        </button>

        <button
          onClick={handleBitbucketLogin}
          style={{ ...buttonStyle, backgroundColor: '#2684FF' }}
        >
          Login with Bitbucket
        </button>
      </div>
    </div>
  );
}

export default LoginPage;
