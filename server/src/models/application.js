import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Interview Scheduled', 'Offered', 'Rejected', 'Withdrawn'],
      default: 'Applied',
      index: true,
    },
    appliedAt: { type: Date, default: Date.now },
  },
  // One application per student+company pair
  { timestamps: true },
);

// Compound unique index to enforce one application per student+company
applicationSchema.index({ student: 1, company: 1 }, { unique: true });

const Application = mongoose.models.Application || mongoose.model('Application', applicationSchema);

export default Application;
