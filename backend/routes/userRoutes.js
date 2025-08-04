const express = require('express');
const router = express.Router();
const AutoReviewSetting = require('../models/AutoReviewSettings');

router.get('/profile', async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const allRepos = await AutoReviewSetting.find({ userId: req.user.id });
    const autoReviewEnabled = allRepos.filter(repo => repo.isEnabled);

    res.json({
      name: req.user.displayName,
      email: req.user.emails?.[0]?.value || 'N/A',
      totalRepos: allRepos.length,
      autoReviewRepos: autoReviewEnabled.length
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
