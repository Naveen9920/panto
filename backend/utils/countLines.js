// utils/countLines.js
const axios = require('axios');

/**
 * GitHub line counter – already working
 */
async function countGitHubRepoLines(owner, repo, token) {
  let totalLines = 0;

  try {
    // 1. Get default branch
    const branchRes = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}`,
      { headers: { Authorization: `token ${token}` } }
    );
    const defaultBranch = branchRes.data.default_branch;

    // 2. Get latest commit on default branch
    const commitRes = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/commits/${defaultBranch}`,
      { headers: { Authorization: `token ${token}` } }
    );
    const treeSha = commitRes.data.commit.tree.sha;

    // 3. Get full tree (list of all files)
    const treeRes = await axios.get(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${treeSha}?recursive=1`,
      { headers: { Authorization: `token ${token}` } }
    );

    const files = treeRes.data.tree.filter(item => item.type === 'blob');

    // 4. Loop over each file and fetch content
    for (const file of files) {
      try {
        const rawRes = await axios.get(
  `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${file.path}`,
  { responseType: 'text' } // <-- add this
);

        const lines = rawRes.data.split('\n').filter(line => line.trim() !== '').length;
        totalLines += lines;
      } catch (err) {
        console.warn(`Failed to fetch ${file.path}: ${err.message}`);
      }
    }
  } catch (err) {
    console.error('GitHub line count error:', err.message);
  }

  return totalLines;
}


/**
 * Bitbucket line counter – NEW
 */
async function countBitbucketRepoLines(username, repoSlug, token, branch = 'master') {
  let totalLines = 0;

  try {
    // Fetch all files in the repo (flat structure)
    const result = await axios.get(
      `https://api.bitbucket.org/2.0/repositories/${username}/${repoSlug}/src/${branch}/`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const files = result.data.values || [];
    for (const file of files) {
      if (file.type === 'commit_file' && !file.path.endsWith('/')) {
        try {
          const rawRes = await axios.get(
            `https://api.bitbucket.org/2.0/repositories/${username}/${repoSlug}/src/${branch}/${file.path}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const lines = rawRes.data.split('\n').filter(line => line.trim() !== '').length;
          totalLines += lines;
        } catch (e) {
          console.warn(`Failed to fetch ${file.path}:`, e.message);
        }
      }
    }
  } catch (err) {
    console.error('Bitbucket line count error:', err.message);
  }

  return totalLines;
}

module.exports = {
  countGitHubRepoLines,
  countBitbucketRepoLines,
};
