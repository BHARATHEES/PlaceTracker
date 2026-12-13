import express from 'express';
import mongoose from 'mongoose';
import { body, validationResult } from 'express-validator';
import Application from '../models/application.js';
import Company from '../models/company.js';
import User from '../models/user.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

const createCompanyValidation = [
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('description').optional().isString(),
  body('eligibility.minCgpa').optional().isNumeric().withMessage('Eligibility minCgpa must be numeric'),
  body('eligibility.departments').optional().isArray(),
  body('eligibility.passOutYear').optional().isInt(),
  body('applyBy').optional().isISO8601().withMessage('Invalid applyBy date'),
  body('logoUrl').optional().isURL().withMessage('Invalid logo URL'),
];

const patchStatusValidation = [
  body('status')
    .isIn(['Applied', 'Shortlisted', 'Interview Scheduled', 'Offered', 'Rejected', 'Withdrawn'])
    .withMessage('Invalid status'),
];

// ---------- Profile ----------
const updateAdminProfileValidation = [
  body('name').optional().notEmpty().withMessage('Name must not be empty').trim(),
];

router.get('/me', requireAuth, requireRole('admin'), (req, res) => {
  const { _id, role, name, email } = req.user;
  res.status(200).json({ user: { _id, role, name, email } });
});

router.put('/me', requireAuth, requireRole('admin'), updateAdminProfileValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
  }

  try {
    if (req.body.name !== undefined) req.user.name = req.body.name;
    await req.user.save();

    const { _id, role, name, email } = req.user;
    res.status(200).json({ message: 'Profile updated', user: { _id, role, name, email } });
  } catch (err) {
    next(err);
  }
});

// List all companies (drives)
router.get('/companies', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const companies = await Company.find();
    res.status(200).json(companies);
  } catch (err) {
    next(err);
  }
});

// Get a single drive
router.get('/companies/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Company not found' } });
    }
    res.status(200).json(company);
  } catch (err) {
    next(err);
  }
});

// Create a new company/drive
router.post('/companies', requireAuth, requireRole('admin'), createCompanyValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
  }

  const { name, description, eligibility, applyBy, logoUrl } = req.body;

  try {
    const company = new Company({
      name,
      description,
      eligibility,
      applyBy,
      logoUrl,
      createdBy: req.user._id,
    });
    await company.save();
    res.status(201).json({ message: 'Company created', company });
  } catch (err) {
    next(err);
  }
});

// Update a drive
router.put('/companies/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Company not found' } });
    }

    if (req.body.name !== undefined) company.name = req.body.name;
    if (req.body.description !== undefined) company.description = req.body.description;
    if (req.body.eligibility !== undefined) company.eligibility = req.body.eligibility;
    if (req.body.applyBy !== undefined) company.applyBy = req.body.applyBy;
    if (req.body.logoUrl !== undefined) company.logoUrl = req.body.logoUrl;
    if (req.body.isActive !== undefined) company.isActive = req.body.isActive;

    await company.save();
    res.status(200).json({ message: 'Company updated', company });
  } catch (err) {
    next(err);
  }
});

// Deactivate a drive (soft delete)
router.delete('/companies/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Company not found' } });
    }
    company.isActive = false;
    await company.save();
    res.status(200).json({ message: 'Company deactivated', company });
  } catch (err) {
    next(err);
  }
});

// List all applications with filters
router.get('/applications', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { company, status, department, student } = req.query;

    if (department) {
      // Filter by the related student's department via a $lookup.
      // Aggregations do not cast strings to ObjectId, so cast explicitly.
      const match = {};
      if (company) match.company = new mongoose.Types.ObjectId(company);
      if (status) match.status = status;
      if (student) match.student = new mongoose.Types.ObjectId(student);

      const applications = await Application.aggregate([
        { $match: match },
        {
          $lookup: {
            from: 'users',
            localField: 'student',
            foreignField: '_id',
            as: 'student',
          },
        },
        { $unwind: '$student' },
        // $lookup returns raw user docs; select:false does not apply here.
        { $project: { 'student.passwordHash': 0 } },
        { $match: { 'student.department': department } },
        {
          $lookup: {
            from: 'companies',
            localField: 'company',
            foreignField: '_id',
            as: 'company',
          },
        },
        { $unwind: '$company' },
      ]);

      return res.status(200).json(applications);
    }

    const filter = {};
    if (company) filter.company = company;
    if (status) filter.status = status;
    if (student) filter.student = student;

    const applications = await Application.find(filter)
      .populate('company')
      .populate({ path: 'student', select: '-passwordHash' });
    res.status(200).json(applications);
  } catch (err) {
    next(err);
  }
});

// Get a single application
router.get('/applications/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('company')
      .populate({ path: 'student', select: '-passwordHash' });
    if (!application) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Application not found' } });
    }
    res.status(200).json(application);
  } catch (err) {
    next(err);
  }
});

// Update application status
router.patch('/applications/:id/status', requireAuth, requireRole('admin'), patchStatusValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
  }

  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Application not found' } });
    }

    application.status = req.body.status;
    await application.save();
    res.status(200).json({ message: 'Application status updated', application });
  } catch (err) {
    next(err);
  }
});

// List all students with placement summary
router.get('/students', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const students = await User.find({ role: 'student' }).select('-passwordHash');
    res.status(200).json(students);
  } catch (err) {
    next(err);
  }
});

export default router;
