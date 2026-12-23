import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/env.js';

const generateToken = (id) => {
  return jwt.sign({ id }, getJwtSecret(), {
    expiresIn: '7d',
  });
};

// POST /api/auth/register
export const registerUser = async (req, res) => {
  let { name, email, password } = req.body || {};
  try {
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }
    name = name.trim();
    email = email.toLowerCase().trim();

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }
    const user = await User.create({ name, email, password });
    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: 'User already exists' });
    }
    res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/login
export const authUser = async (req, res) => {
  let { email, password } = req.body || {};
  try {
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }
    email = email.toLowerCase().trim();
    const user = await User.findOne({ email });
    if (user && !user.password) {
      return res.status(401).json({ message: 'This account uses Google sign-in. Please continue with Google.' });
    }
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/auth/me — restore session from token
export const getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'User not found or unauthenticated' });
    }
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/auth/profile (kept for backward compat)
export const getUserProfile = async (req, res) => {
  return getMe(req, res);
};

// POST /api/auth/logout — stateless, just instructs frontend
export const logoutUser = async (_req, res) => {
  res.json({ message: 'Logged out successfully. Please clear your token.' });
};

// Used by passport callback to generate token for Google OAuth users
export { generateToken };
