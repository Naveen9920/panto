const express = require('express');
const axios = require('axios');
const AutoReview = require('../models/AutoReviewSettings');
const router = express.Router();
const { countGitHubRepoLines } = require('../utils/countLines');
const { countBitbucketRepoLines } = require('../utils/countLines');



function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ error: 'Unauthorized' });
}

// 📥 GET all repos (GitHub, GitLab, Bitbucket)
router.get('/', ensureAuthenticated, async (req, res) => {
  try {
    const { accessToken, provider } = req.user;

    let apiUrl, headers;
    let repos = [];

    if (provider === 'github') {
      apiUrl = 'https://api.github.com/user/repos?per_page=100';
      headers = { Authorization: `token ${accessToken}` };

      const { data } = await axios.get(apiUrl, { headers });
      repos = data.map(repo => ({
        id: repo.id,
        name: repo.name,
        stars: repo.stargazers_count,
        default_branch: repo.default_branch,
      }));
    }

    else if (provider === 'gitlab') {
      apiUrl = 'https://gitlab.com/api/v4/projects?membership=true&simple=true&per_page=100';
      headers = { Authorization: `Bearer ${accessToken}` };

      const { data } = await axios.get(apiUrl, { headers });
      repos = data.map(repo => ({
        id: repo.id,
        name: repo.name,
        stars: repo.star_count,
        default_branch: repo.default_branch,
      }));
    }

    else if (provider === 'bitbucket') {
      apiUrl = 'https://api.bitbucket.org/2.0/repositories?role=member';
      headers = { Authorization: `Bearer ${accessToken}` };

      const { data } = await axios.get(apiUrl, { headers });
      repos = data.values.map(repo => ({
        id: repo.uuid,
        name: repo.name,
        stars: 0,
        default_branch: repo.mainbranch?.name || 'master',
      }));
      
    }

    // Load auto-review settings from DB
    const settings = await AutoReview.find({ userId: req.user._id });
    const settingMap = {};
    settings.forEach(s => settingMap[s.repoId] = s);

    // Merge setting into repo list
    const merged = repos.map(repo => ({
      ...repo,
      isEnabled: settingMap[repo.id]?.isEnabled || false,
    }));

    res.json(merged);
  } catch (err) {
    console.error('Repo fetch error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to fetch repos' });
  }
});

// 🔄 Toggle Auto Review
router.post('/toggle', ensureAuthenticated, async (req, res) => {
  const { repoId, repoName, enable } = req.body;

  try {
    const setting = await AutoReview.findOneAndUpdate(
      { userId: req.user._id, repoId },
      { repoName, isEnabled: enable },
      { upsert: true, new: true }
    );

    res.json({ success: true, setting });
  } catch (err) {
    console.error('Toggle error:', err);
    res.status(500).json({ error: 'Failed to toggle auto review' });
  }
});

// 📥 GET single repo details (ID)
// 📥 GET single repo details (ID)
router.get('/:id', ensureAuthenticated, async (req, res) => {
  const { accessToken, provider } = req.user;
  const repoId = req.params.id;

  try {
    let repo;
    let headers = {};
    let linesOfCode = 0;

    if (provider === 'github') {
      headers = { Authorization: `token ${accessToken}` };

      const { data } = await axios.get('https://api.github.com/user/repos?per_page=100', { headers });

      const matchedRepo = data.find(r => r.id.toString() === repoId);
      if (!matchedRepo) return res.status(404).json({ error: 'Repo not found' });

      repo = {
        id: matchedRepo.id,
        name: matchedRepo.name,
        stars: matchedRepo.stargazers_count,
        default_branch: matchedRepo.default_branch,
        owner: matchedRepo.owner.login,
      };

      // ✅ Count total lines in default branch
      linesOfCode = await countGitHubRepoLines(repo.owner, repo.name, accessToken, repo.default_branch);
    }

    else if (provider === 'gitlab') {
      headers = { Authorization: `Bearer ${accessToken}` };
      const { data } = await axios.get(`https://gitlab.com/api/v4/projects/${repoId}`, { headers });
      repo = {
        id: data.id,
        name: data.name,
        stars: data.star_count,
        default_branch: data.default_branch,
      };
    }

    else if (provider === 'bitbucket') {
      headers = { Authorization: `Bearer ${accessToken}` };
      const { data } = await axios.get('https://api.bitbucket.org/2.0/repositories?role=member', { headers });

      const matched = data.values.find(r => r.uuid === repoId);
      if (!matched) return res.status(404).json({ error: 'Bitbucket repo not found' });

      const workspace = matched.workspace?.slug || matched.owner?.username;
      const slug = matched.slug;

      const { data: repoData } = await axios.get(
        `https://api.bitbucket.org/2.0/repositories/${workspace}/${slug}`,
        { headers }
      );

      repo = {
        id: repoData.uuid,
        name: repoData.name,
        stars: 0,
        default_branch: repoData.mainbranch?.name || 'master',
      };
        lineCount = await countBitbucketRepoLines(workspace, slug, accessToken, repo.default_branch);
    }

    if (!repo) return res.status(404).json({ error: 'Repo not found' });

    const setting = await AutoReview.findOne({ userId: req.user._id, repoId: repo.id });

    res.json({
      id: repo.id,
      name: repo.name,
      stars: repo.stars,
      defaultBranch: repo.default_branch,
      isEnabled: setting?.isEnabled || false,
      linesOfCode: linesOfCode ?? 0
    });
  } catch (err) {
    console.error('Repo fetch error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to fetch repo details' });
  }
});



module.exports = router;
