import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true, index: true },
    round: { type: String },
    scheduledAt: { type: Date },
    venueOrMode: { type: String },
    notes: { type: String },
  },
  { timestamps: true },
);

const Interview = mongoose.model('Interview', interviewSchema);

export default Interview;
