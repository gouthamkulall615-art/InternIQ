import express from 'express';
import passport from 'passport';
import { registerUser, authUser, getMe, getUserProfile, logoutUser, generateToken } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { resolveSafeClientOrigin } from '../config/origins.js';

const router = express.Router();

// Email/password auth
router.post('/register', registerUser);
router.post('/login', authUser);

// Session restore & user info
router.get('/me', protect, getMe);
router.get('/profile', protect, getUserProfile); // backward compat

// Logout (stateless — frontend clears token)
router.post('/logout', logoutUser);

// Google OAuth
// Initiates the Google OAuth consent screen
router.get('/google', (req, res, next) => {
  // Determine and validate frontend client origin (query param, Referer header, or env default)
  const origin = resolveSafeClientOrigin(req.query.origin || req.headers.referer);

  if (!process.env.GOOGLE_CLIENT_ID?.trim() || !process.env.GOOGLE_CLIENT_SECRET?.trim()) {
    return res.redirect(
      `${origin}/login?error=${encodeURIComponent('Google OAuth is not configured on the server.')}`
    );
  }

  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
    prompt: 'select_account',
    state: origin,
  })(req, res, next);
});

// Google OAuth callback — issues JWT and redirects to frontend
router.get('/google/callback', (req, res, next) => {
  // Extract and validate origin from OAuth state param against the origin allowlist
  const clientURL = resolveSafeClientOrigin(req.query.state);

  if (!process.env.GOOGLE_CLIENT_ID?.trim() || !process.env.GOOGLE_CLIENT_SECRET?.trim()) {
    return res.redirect(
      `${clientURL}/login?error=${encodeURIComponent('Google OAuth is not configured on the server.')}`
    );
  }

  passport.authenticate('google', { session: false }, (err, user, info) => {
    if (err || !user) {
      console.error('Google OAuth callback error:', err || info);
      const errorMsg = err?.message || info?.message || 'Authentication with Google failed';
      return res.redirect(`${clientURL}/login?error=${encodeURIComponent(errorMsg)}`);
    }

    const token = generateToken(user._id);
    return res.redirect(`${clientURL}/auth/callback?token=${encodeURIComponent(token)}`);
  })(req, res, next);
});

export default router;
