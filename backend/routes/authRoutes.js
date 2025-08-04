const express = require('express');
const passport = require('passport');
const router = express.Router();

// Login with GitHub
router.get('/github', passport.authenticate('github', { scope: ['user:email', 'repo'] }));

// GitHub Callback
router.get('/github/callback',
  passport.authenticate('github', { failureRedirect: 'http://localhost:3000' }),
  (req, res) => {
    res.redirect('http://localhost:5173/dashboard');
  }
);
/*router.get('/gitlab', passport.authenticate('gitlab', {
  scope: ['read_user', 'read_api'],
}));
router.get(
  '/gitlab/callback',
  passport.authenticate('gitlab', {
    failureRedirect: '/',
    successRedirect: 'http://localhost:5173/dashboard',
  })
);

*/
// Login with Bitbucket
router.get('/bitbucket', passport.authenticate('bitbucket'));

// Bitbucket Callback
router.get(
  '/bitbucket/callback',
  passport.authenticate('bitbucket', {
    failureRedirect: 'http://localhost:3000',
    successRedirect: 'http://localhost:5173/dashboard',
  })
);

// Logout
router.get('/logout', (req, res, next) => {
  req.logout(err => {
    if (err) return next(err);

    req.session.destroy(() => {
      res.clearCookie('connect.sid'); // Destroy session cookie
      res.json({ success: true });
    });
  });
});



module.exports = router;
