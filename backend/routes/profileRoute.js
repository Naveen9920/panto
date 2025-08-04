// routes/profileRoute.js
const express = require('express');
const AutoReview = require('../models/AutoReviewSettings');
const router = express.Router();

function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ error: 'Unauthorized' });
}

router.get('/', ensureAuthenticated, async (req, res) => {
  try {
    const { username, email, provider, accessToken } = req.user;

    let repoCount = 0;

    if (provider === 'github') {
      const response = await fetch('https://api.github.com/user/repos?per_page=100', {
        headers: { Authorization: `token ${accessToken}` },
      });
      const data = await response.json();
      repoCount = data.length;
    } else if (provider === 'bitbucket') {
        repoCount = 0;
  let nextUrl = 'https://api.bitbucket.org/2.0/repositories?role=member';

  while (nextUrl) {
    const response = await fetch(nextUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const data = await response.json();
    console.log("🔍 Bitbucket Repo Response:", JSON.stringify(data, null, 2));

    if (data.values) {
      repoCount += data.values.length;
    } else {
      console.warn("⚠️ No 'values' in Bitbucket response");
    }

    nextUrl = data.next;
  }
}


    const autoReviewCount = await AutoReview.countDocuments({
      userId: req.user._id,
      isEnabled: true,
    });

    res.json({
      username,
      email,
      totalRepos: repoCount,
      autoReviewEnabled: autoReviewCount,
    });
  } catch (err) {
    console.error('Profile fetch error:', err);
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

module.exports = router;
