const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const BitbucketStrategy = require('passport-bitbucket-oauth2').Strategy;
const User = require('../models/User');

// ✅ GitHub OAuth
passport.use(new GitHubStrategy(
  {
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: '/auth/github/callback',
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const user = await User.findOneAndUpdate(
        { githubId: profile.id },
        {
          githubId: profile.id,
          username: profile.username,
          email: profile.emails?.[0]?.value || `${profile.username}@github.com`,
          avatar: profile.photos?.[0]?.value || '',
          accessToken,
          provider: 'github',
        },
        { upsert: true, new: true }
      );

      return done(null, user);
    } catch (err) {
      console.error('GitHub Auth Error:', err);
      return done(err);
    }
  }
));

// ✅ Bitbucket OAuth (with fallback email to prevent duplicate "")
passport.use(new BitbucketStrategy(
  {
    clientID: process.env.BITBUCKET_CLIENT_ID,
    clientSecret: process.env.BITBUCKET_CLIENT_SECRET,
    callbackURL: '/auth/bitbucket/callback',
    scope: ['account', 'repository'],
  },
  async (accessToken, refreshToken, profile, done) => {
    console.log("🎯 Bitbucket callback triggered");
    console.log("👤 Bitbucket profile:", profile);

    try {
      const fallbackEmail = `${profile.username}@bitbucket.com`;

      const user = await User.findOneAndUpdate(
        { bitbucketId: profile.id },
        {
          bitbucketId: profile.id,
          username: profile.username,
          email: profile.emails?.[0]?.value || fallbackEmail,
          avatar: profile._json.links?.avatar?.href || '',
          accessToken,
          provider: 'bitbucket',
        },
        { upsert: true, new: true }
      );

      return done(null, user);
    } catch (err) {
      console.error("❌ Bitbucket Auth Error:", err);
      return done(err);
    }
  }
));

// 🔐 Passport session support
passport.serializeUser((user, done) => {
  done(null, user.id); // Mongo _id
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;
