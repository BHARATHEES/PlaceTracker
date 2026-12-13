import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    eligibility: {
      minCgpa: { type: Number },
      departments: [{ type: String }],
      passOutYear: { type: Number },
    },
    applyBy: { type: Date },
    isActive: { type: Boolean, default: true },
    logoUrl: { type: String },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
);

// Active drives only; deactivated drives stop accepting new applications.
companySchema.index({ isActive: 1 });

const Company = mongoose.model('Company', companySchema);

export default Company;
