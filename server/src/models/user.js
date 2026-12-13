import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['student', 'admin'],
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name is too long'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },

    // Student-only fields (required for students, ignored for admins)
    studentId: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
      required: function () {
        return this.role === 'student';
      },
    },
    department: {
      type: String,
      trim: true,
      required: function () {
        return this.role === 'student';
      },
    },
    cgpa: {
      type: Number,
      min: [0, 'CGPA must be at least 0'],
      max: [10, 'CGPA must be at most 10'],
      required: function () {
        return this.role === 'student';
      },
    },
    passOutYear: {
      type: Number,
      required: function () {
        return this.role === 'student';
      },
    },
    skills: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// Compound search helper: students in a given department
userSchema.index({ role: 1, department: 1 });

const User = mongoose.models.User || mongoose.model('User', userSchema);

export default User;
