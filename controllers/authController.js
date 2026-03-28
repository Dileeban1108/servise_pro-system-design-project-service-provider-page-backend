const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { pool } = require('../config/db');

// ── Helper: generate JWT ──────────────────────────────────────
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// ─────────────────────────────────────────────────────────────
// @desc    Register a new service provider
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, category, bio } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    // Check if email already exists
    const [existing] = await pool.execute(
      'SELECT id FROM providers WHERE email = ?', [email]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    // Hash password
    const salt           = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert provider
    const [result] = await pool.execute(
      `INSERT INTO providers (name, email, password, phone, category, bio)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, email, hashedPassword, phone || null, category || null, bio || null]
    );

    const providerId = result.insertId;

    // Fetch inserted row
    const [rows] = await pool.execute(
      'SELECT id, name, email, phone, category, profile_image, rating, created_at FROM providers WHERE id = ?',
      [providerId]
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      data: {
        provider: rows[0],
        token:    generateToken(providerId),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Login a service provider
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    // Find provider
    const [rows] = await pool.execute(
      'SELECT * FROM providers WHERE email = ? AND is_active = 1',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const provider = rows[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, provider.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    // Remove password from response
    const { password: _, ...providerData } = provider;

    res.json({
      success: true,
      message: 'Login successful.',
      data: {
        provider: providerData,
        token:    generateToken(provider.id),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Get logged-in provider profile
// @route   GET /api/auth/me
// @access  Private
// ─────────────────────────────────────────────────────────────
const getMe = async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, email, phone, category, bio, profile_image, rating, total_reviews, created_at
       FROM providers WHERE id = ?`,
      [req.provider.id]
    );

    res.json({ success: true, data: { provider: rows[0] } });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Update provider profile
// @route   PUT /api/auth/profile
// @access  Private
// ─────────────────────────────────────────────────────────────
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, category, bio } = req.body;
    const providerId = req.provider.id;

    await pool.execute(
      `UPDATE providers SET name = ?, phone = ?, category = ?, bio = ?, updated_at = NOW()
       WHERE id = ?`,
      [name || req.provider.name, phone || null, category || null, bio || null, providerId]
    );

    const [rows] = await pool.execute(
      'SELECT id, name, email, phone, category, bio, profile_image, rating, total_reviews FROM providers WHERE id = ?',
      [providerId]
    );

    res.json({ success: true, message: 'Profile updated.', data: { provider: rows[0] } });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────
// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
// ─────────────────────────────────────────────────────────────
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Both current and new password are required.' });
    }

    // Get current hashed password
    const [rows] = await pool.execute(
      'SELECT password FROM providers WHERE id = ?', [req.provider.id]
    );

    const isMatch = await bcrypt.compare(currentPassword, rows[0].password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const salt      = await bcrypt.genSalt(10);
    const newHashed = await bcrypt.hash(newPassword, salt);

    await pool.execute(
      'UPDATE providers SET password = ?, updated_at = NOW() WHERE id = ?',
      [newHashed, req.provider.id]
    );

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateProfile, changePassword };
