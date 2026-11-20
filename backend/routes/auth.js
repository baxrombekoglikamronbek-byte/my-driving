const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const requireAuth = require('../middleware/require-auth');

const router = express.Router();

function normalizePhone(value) {
  return String(value || '').trim().replace(/[\s()-]/g, '');
}

router.post('/login', async (req, res, next) => {
  try {
    const phone = normalizePhone(req.body.phone);
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!phone || !password || phone.length > 32 || password.length > 200) {
      return res.status(400).json({ error: 'Telefon raqami va parolni kiriting' });
    }

    const result = await db.query(
      'SELECT id, full_name, phone, password_hash, role, school_id, is_active FROM users WHERE phone = $1 LIMIT 1',
      [phone]
    );
    const user = result.rows[0];
    const validPassword = user && await bcrypt.compare(password, user.password_hash);
    if (!validPassword || !user.is_active) {
      return res.status(401).json({ error: 'Telefon raqami yoki parol noto‘g‘ri' });
    }
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      throw new Error('JWT_SECRET kamida 32 belgidan iborat bo‘lishi kerak');
    }

    const token = jwt.sign(
      { role: user.role, schoolId: user.school_id },
      process.env.JWT_SECRET,
      { subject: String(user.id), expiresIn: '12h' }
    );
    return res.json({
      token,
      user: { id: user.id, fullName: user.full_name, phone: user.phone, role: user.role, schoolId: user.school_id }
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const result = await db.query(
      'SELECT id, full_name, phone, role, school_id, is_active FROM users WHERE id = $1 LIMIT 1',
      [req.auth.userId]
    );
    const user = result.rows[0];
    if (!user || !user.is_active) return res.status(401).json({ error: 'Hisob faol emas' });
    return res.json({
      user: { id: user.id, fullName: user.full_name, phone: user.phone, role: user.role, schoolId: user.school_id }
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
