import './config/env.js';
import authRoutes from './routes/authRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import analyzerRoutes from './routes/analyzerRoutes.js';
import resumeBuilder from './routes/resumeBuilder.route.js';
import { protect } from './middleware/auth.js';

import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import passport from "passport";
import configurePassport from "./config/passport.js";
import { isAllowedOrigin } from "./config/origins.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Trust Render / reverse-proxy headers so req.protocol & OAuth redirect URIs use HTTPS in production
app.set('trust proxy', 1);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like server-to-server, curl, Postman, browser navigations)
    if (!origin) return callback(null, true);
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
}));

app.use(express.json());

// Lightweight health check endpoint for monitoring and cold-start warmup
// Does not touch DB, requires no auth, responds immediately with 200
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok", uptime: process.uptime() });
});

// Maintenance mode middleware: return HTTP 503 when maintenance flag is true
app.use((_req, res, next) => {
  if (process.env.VITE_MAINTENANCE_MODE === 'true' || process.env.MAINTENANCE_MODE === 'true') {
    return res.status(503).json({ message: "Under maintenance" });
  }
  next();
});

// Initialize Passport (no sessions — we use JWT)
configurePassport();
app.use(passport.initialize());

app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/analyzer', analyzerRoutes);
app.use('/api/resume-builder', resumeBuilder(protect));

// JSON error handler for malformed payloads or unexpected runtime errors
app.use((err, _req, res, _next) => {
  const status = err?.status || err?.statusCode || 500;
  res.status(status).json({ message: err?.message || 'Internal server error' });
});

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
