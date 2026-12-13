import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/user.js';
import { hashPassword, comparePassword, signToken } from '../utils/password.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

// Validation chains
const registerValidation = [
  body('role').isIn(['student', 'admin']).withMessage('role must be student or admin'),
  body('name').notEmpty().withMessage('name is required'),
  body('email').isEmail().normalizeEmail().withMessage('valid email required'),
  body('password').isLength({ min: 8 }).withMessage('password must be at least 8 characters'),
  // Student-specific fields — required only when role is student
  body('studentId').if((value, { req }) => req.body.role === 'student').notEmpty().withMessage('studentId required for students'),
  body('department').if((value, { req }) => req.body.role === 'student').notEmpty().withMessage('department required for students'),
  body('cgpa').if((value, { req }) => req.body.role === 'student').isFloat({ min: 0, max: 10 }).withMessage('cgpa must be between 0 and 10'),
  body('passOutYear').if((value, { req }) => req.body.role === 'student').isInt({ min: 2000, max: 2100 }).withMessage('passOutYear required for students'),
];

const loginValidation = [
  body('role').isIn(['student', 'admin']).withMessage('role must be student or admin'),
  body('email').isEmail().normalizeEmail().withMessage('valid email required'),
  body('password').notEmpty().withMessage('password is required'),
];

router.post('/register', registerValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
  }

  const { role, name, email, password, studentId, department, cgpa, passOutYear } = req.body;

  // Admin accounts are restricted to the single owner email configured in .env
  // (ADMIN_EMAIL). Public registration can only create student accounts;
  // there is no invite flow in v1.
  if (role === 'admin') {
    const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase();
    if (!adminEmail || email.toLowerCase() !== adminEmail) {
      return res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Admin registration is restricted to the account owner' },
      });
    }
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: { code: 'CONFLICT', message: 'Email already registered' } });
    }

    const passwordHash = hashPassword(password);
    const user = new User({
      role,
      name,
      email,
      passwordHash,
      ...(role === 'student' ? { studentId, department, cgpa, passOutYear } : {}),
    });

    await user.save();

    // Generate session token and set HttpOnly cookie
    const token = signToken(user._id);
    res.cookie('pt_session', token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(201).json({
      message: 'Registered successfully',
      user: {
        _id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        department: user.department,
        cgpa: user.cgpa,
        passOutYear: user.passOutYear,
        skills: user.skills,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', loginValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
  }

  const { role, email, password } = req.body;

  try {
    const user = await User.findOne({ email, role }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid credentials' } });
    }

    const validPassword = comparePassword(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid credentials' } });
    }

    const token = signToken(user._id);
    res.cookie('pt_session', token, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({
      message: 'Logged in successfully',
      user: {
        _id: user._id,
        role: user.role,
        name: user.name,
        email: user.email,
        studentId: user.studentId,
        department: user.department,
        cgpa: user.cgpa,
        passOutYear: user.passOutYear,
        skills: user.skills,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('pt_session');
  res.status(200).json({ message: 'Logged out successfully' });
});

router.get('/me', requireAuth, (req, res) => {
  const { _id, role, name, email, studentId, department, cgpa, passOutYear, skills } = req.user;
  res.status(200).json({ user: { _id, role, name, email, studentId, department, cgpa, passOutYear, skills } });
});

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
];

router.post('/change-password', requireAuth, changePasswordValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
  }

  const { currentPassword, newPassword } = req.body;

  try {
    // requireAuth loads the user without passwordHash (select:false); refetch with it.
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user || !comparePassword(currentPassword, user.passwordHash)) {
      return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Current password is incorrect' } });
    }

    user.passwordHash = hashPassword(newPassword);
    await user.save();

    res.status(200).json({ message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
});

export default router;
