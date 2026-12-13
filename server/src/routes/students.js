import express from 'express';
import { body, param, validationResult } from 'express-validator';
import Application from '../models/application.js';
import Company from '../models/company.js';
import Interview from '../models/interview.js';
import Preparation from '../models/preparation.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Validation chains
const createApplicationValidation = [
  body('company').isMongoId().withMessage('Valid company ID required'),
];

const interviewValidation = [
  body('round').notEmpty().withMessage('Round is required').trim(),
  body('scheduledAt').isISO8601().withMessage('Invalid date format'),
  body('venueOrMode').notEmpty().withMessage('Venue or mode required').trim(),
  body('notes').optional().isString(),
];

const prepValidation = [
  body('skill').notEmpty().withMessage('Skill is required').trim(),
  body('status')
    .optional()
    .isIn(['Not Started', 'In Progress', 'Completed'])
    .withMessage('Invalid status'),
];

// PUT /preparation/:id only sends { status } from the client dropdowns,
// so skill must be optional there.
const prepUpdateValidation = [
  body('skill').optional().notEmpty().withMessage('Skill must not be empty').trim(),
  body('status')
    .isIn(['Not Started', 'In Progress', 'Completed'])
    .withMessage('Invalid status'),
];

const updateProfileValidation = [
  body('name').optional().notEmpty().withMessage('Name must not be empty').trim(),
  body('cgpa').optional().isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10'),
  body('passOutYear').optional().isInt({ min: 2000, max: 2100 }).withMessage('Invalid passOutYear'),
  body('skills').optional().isArray().withMessage('Skills must be an array'),
  body('department').optional().notEmpty().withMessage('Department must not be empty').trim(),
];

// ---------- Profile ----------
router.get('/me', requireAuth, requireRole('student'), (req, res) => {
  const { _id, role, name, email, studentId, department, cgpa, passOutYear, skills } = req.user;
  res.status(200).json({ user: { _id, role, name, email, studentId, department, cgpa, passOutYear, skills } });
});

router.put('/me', requireAuth, requireRole('student'), updateProfileValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
  }

  try {
    const allowed = ['name', 'department', 'cgpa', 'passOutYear', 'skills'];
    for (const field of allowed) {
      if (req.body[field] !== undefined) req.user[field] = req.body[field];
    }
    await req.user.save();

    const { _id, role, name, email, studentId, department, cgpa, passOutYear, skills } = req.user;
    res.status(200).json({
      message: 'Profile updated',
      user: { _id, role, name, email, studentId, department, cgpa, passOutYear, skills },
    });
  } catch (err) {
    next(err);
  }
});

// ---------- Companies ----------
function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/companies', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const { search, department } = req.query;
    const filter = { isActive: true };
    if (search) filter.name = { $regex: escapeRegExp(search), $options: 'i' };
    if (department) filter['eligibility.departments'] = department;

    const companies = await Company.find(filter);
    res.status(200).json(companies);
  } catch (err) {
    next(err);
  }
});

router.get('/companies/:id', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company || !company.isActive) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Company not found' } });
    }
    res.status(200).json(company);
  } catch (err) {
    next(err);
  }
});

// ---------- Applications ----------
router.post(
  '/applications',
  requireAuth,
  requireRole('student'),
  createApplicationValidation,
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
    }

    try {
      const { company } = req.body;

      const drive = await Company.findById(company);
      if (!drive || !drive.isActive) {
        return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Company not found' } });
      }

      // Active eligibility checks. Entries are optional in a sparse drive, so
      // only enforce a criterion when the drive specifies it.
      const eligibility = drive.eligibility || {};
      if (eligibility.minCgpa != null && req.user.cgpa < eligibility.minCgpa) {
        return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'CGPA too low for this drive' } });
      }
      if (eligibility.departments?.length && !eligibility.departments.includes(req.user.department)) {
        return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Department not eligible for this drive' } });
      }
      if (eligibility.passOutYear != null && req.user.passOutYear !== eligibility.passOutYear) {
        return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Pass-out year not eligible for this drive' } });
      }
      if (drive.applyBy && new Date() > drive.applyBy) {
        return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Application deadline has passed' } });
      }

      const existing = await Application.findOne({ student: req.user._id, company });
      if (existing) {
        return res.status(409).json({ error: { code: 'CONFLICT', message: 'You already applied to this company' } });
      }

      const application = new Application({ student: req.user._id, company, status: 'Applied' });
      await application.save();

      res.status(201).json({ message: 'Application submitted', application });
    } catch (err) {
      next(err);
    }
  },
);

router.get('/applications', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user._id }).populate('company');
    res.status(200).json(applications);
  } catch (err) {
    next(err);
  }
});

router.get('/applications/:id', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).populate('company');
    if (!application || !application.student.equals(req.user._id)) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Application not found' } });
    }
    res.status(200).json(application);
  } catch (err) {
    next(err);
  }
});

// ---------- Interviews ----------
router.get('/interviews', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const myApplications = await Application.find({ student: req.user._id }).select('_id');
    const applicationIds = myApplications.map((a) => a._id);

    const interviews = await Interview.find({ application: { $in: applicationIds } })
      .populate({
        path: 'application',
        populate: { path: 'company', select: 'name' },
      })
      .sort({ scheduledAt: 1 });

    res.status(200).json(interviews);
  } catch (err) {
    next(err);
  }
});

router.get('/applications/:id/interviews', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application || !application.student.equals(req.user._id)) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Application not found' } });
    }

    const interviews = await Interview.find({ application: application._id }).sort({ scheduledAt: 1 });
    res.status(200).json(interviews);
  } catch (err) {
    next(err);
  }
});

router.post('/applications/:id/interviews', requireAuth, requireRole('student'), interviewValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
  }

  try {
    const application = await Application.findById(req.params.id);
    if (!application || !application.student.equals(req.user._id)) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Application not found' } });
    }

    const interview = new Interview({
      application: application._id,
      round: req.body.round,
      scheduledAt: req.body.scheduledAt,
      venueOrMode: req.body.venueOrMode,
      notes: req.body.notes || '',
    });
    await interview.save();

    res.status(201).json({ message: 'Interview round added', interview });
  } catch (err) {
    next(err);
  }
});

router.put('/interviews/:id', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const doc = await Interview.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Interview not found' } });
    }
    const application = await Application.findById(doc.application);
    if (!application || !application.student.equals(req.user._id)) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Interview not found' } });
    }

    if (req.body.round !== undefined) doc.round = req.body.round;
    if (req.body.scheduledAt !== undefined) doc.scheduledAt = req.body.scheduledAt;
    if (req.body.venueOrMode !== undefined) doc.venueOrMode = req.body.venueOrMode;
    if (req.body.notes !== undefined) doc.notes = req.body.notes;

    await doc.save();
    res.status(200).json({ message: 'Interview updated', interview: doc });
  } catch (err) {
    next(err);
  }
});

router.delete('/interviews/:id', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Interview not found' } });
    }
    const application = await Application.findById(interview.application);
    if (!application || !application.student.equals(req.user._id)) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Interview not found' } });
    }

    await interview.deleteOne();
    res.status(200).json({ message: 'Interview deleted' });
  } catch (err) {
    next(err);
  }
});

// ---------- Preparation ----------
router.get('/preparation', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const preparations = await Preparation.find({ student: req.user._id });
    res.status(200).json(preparations);
  } catch (err) {
    next(err);
  }
});

router.post('/preparation', requireAuth, requireRole('student'), prepValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
  }

  try {
    const { skill, status } = req.body;
    let preparation = await Preparation.findOne({ student: req.user._id, skill });
    if (preparation) {
      if (status !== undefined) preparation.status = status;
    } else {
      preparation = new Preparation({ student: req.user._id, skill, status: status || 'Not Started' });
    }
    const wasNew = preparation.isNew;
    await preparation.save();

    res.status(wasNew ? 201 : 200).json({ message: 'Preparation saved', preparation });
  } catch (err) {
    next(err);
  }
});

router.put('/preparation/:id', requireAuth, requireRole('student'), prepUpdateValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: { code: 'VALIDATION_ERROR', details: errors.array() } });
  }

  try {
    const preparation = await Preparation.findById(req.params.id);
    if (!preparation || !preparation.student.equals(req.user._id)) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Preparation record not found' } });
    }

    if (req.body.status !== undefined) preparation.status = req.body.status;
    if (req.body.skill !== undefined) preparation.skill = req.body.skill;

    await preparation.save();
    res.status(200).json({ message: 'Preparation status updated', preparation });
  } catch (err) {
    next(err);
  }
});

export default router;
