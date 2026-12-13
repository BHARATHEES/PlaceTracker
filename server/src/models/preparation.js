import mongoose from 'mongoose';

const preparationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    skill: { type: String, required: true },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Completed'],
      default: 'Not Started',
    },
  },
  { timestamps: true },
);

// One preparation record per student+skill
preparationSchema.index({ student: 1, skill: 1 }, { unique: true });

const Preparation = mongoose.model('Preparation', preparationSchema);

export default Preparation;
