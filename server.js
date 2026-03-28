const express = require('express');
const cors    = require('cors');
const path    = require('path');
require('dotenv').config();

const { testConnection }   = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// Routes
const authRoutes        = require('./routes/authRoutes');
const serviceRoutes     = require('./routes/serviceRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const analyticsRoutes   = require('./routes/analyticsRoutes');
const dashboardRoutes   = require('./routes/dashboardRoutes');

// ─────────────────────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────
app.use(cors({
  origin:      process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods:     ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images as static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health check ──────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'ServicePro API is running 🚀',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// ── API Routes ────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/services',     serviceRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/analytics',    analyticsRoutes);
app.use('/api/dashboard',    dashboardRoutes);

// ── 404 + Global Error Handler ───────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────
const startServer = async () => {
  await testConnection(); // Verify DB before starting
  app.listen(PORT, () => {
    console.log(`\n🚀 ServicePro API started`);
    console.log(`   Port:        http://localhost:${PORT}`);
    console.log(`   Health:      http://localhost:${PORT}/health`);
    console.log(`   Environment: ${process.env.NODE_ENV}\n`);
  });
};

startServer();
