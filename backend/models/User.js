const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  githubId: {
    type: String,
    unique: true,
    sparse: true
  },
  bitbucketId: {
    type: String,
    unique: true,
    sparse: true
  },
  username: String,
  email: {
    type: String,
    unique: true,
    sparse: true // ✅ allow duplicates only if value is null/missing
  },
  avatar: String,
  accessToken: String,
  provider: String // 'github' | 'bitbucket' | 'gitlab'
});

module.exports = mongoose.model('User', userSchema);
