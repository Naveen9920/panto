const mongoose = require('mongoose');

const autoReviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  repoId: {
    type: String,
    required: true,
  },
  repoName: String,
  isEnabled: {
    type: Boolean,
    default: false,
  },
});

module.exports = mongoose.model('AutoReviewSettings', autoReviewSchema);
