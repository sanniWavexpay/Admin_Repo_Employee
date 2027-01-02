const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide full legal name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide corporate work email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
        'Please provide a valid corporate email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false,
    },
    employeeCode: {
      type: String,
      required: [true, 'Please provide employee code'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    avatar: {
      type: String,
      default: '/assets/img/modern-ai-image/user-1.jpg',
    },
    role: {
      type: String,
      enum: ['super_admin', 'branch_admin', 'employee'],
      default: 'employee',
      required: true,
    },
    department: {
      type: String,
      trim: true,
      default: 'Engineering',
      required: true,
    },
    designation: {
      type: String,
      required: [true, 'Please provide official job designation'],
      trim: true,
    },
    branchId: {
      type: String,
      required: [true, 'Please provide branch assignment ID'],
      trim: true,
    },
    branchName: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Terminated', 'On Probation', 'On Notice', 'On Leave'],
      default: 'Active',
      required: true,
    },
    workMode: {
      type: String,
      enum: ['On-Site', 'WFH', 'Hybrid'],
      default: 'On-Site',
    },
    joiningDate: {
      type: String,
      default: () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    },
    salary: {
      type: Number,
      required: [true, 'Please provide monthly gross salary in INR'],
      default: 60000,
      min: [0, 'Salary cannot be negative'],
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    // Detailed Profile & Emergency Info
    resetPasswordOTP: {
      type: String,
      select: false,
    },
    resetPasswordExpire: {
      type: Date,
      select: false,
    },
    resetPasswordAttempts: {
      type: Number,
      default: 0,
      select: false,
    },
    resetPasswordVerificationId: {
      type: String,
      select: false,
    },
    resetPasswordProvider: {
      type: String,
      select: false,
    },
    phone: {
      type: String,
      default: '',
    },
    emergencyContact: {
      type: String,
      default: '',
    },
    currentAddress: {
      type: String,
      default: '',
    },
    bloodGroup: {
      type: String,
      default: '',
    },
    dateOfBirth: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      default: '',
    },
    // Banking & Statutory Identifiers (only populated when entered by Staff or HR)
    bankDetails: {
      bankName: { type: String, default: '' },
      accountNumber: { type: String, default: '' },
      accountMasked: { type: String, default: '' },
      ifscCode: { type: String, default: '' },
      panNumber: { type: String, default: '' },
      uanNumber: { type: String, default: '' },
      pfNumber: { type: String, default: '' },
    },
    // Leave Balances & Annual Quotas
    leaveQuotas: {
      earnedPL: { type: Number, default: 12 },
      casualCL: { type: Number, default: 4 },
      sickSL: { type: Number, default: 3 },
      compOff: { type: Number, default: 0 },
      totalQuota: { type: Number, default: 19 },
    },
    // AI Biometric Face Recognition Enrollment
    faceDescriptor: {
      type: [Number],
      default: [],
      select: false,
    },
    faceImageUrl: {
      type: String,
      default: '',
      select: false,
    },
    faceEnrolledAt: {
      type: Date,
      default: null,
    },
    faceLockState: {
      dateKey: { type: String, default: '' },
      failedAttempts: { type: Number, default: 0 },
      isBlockedToday: { type: Boolean, default: false },
      blockedAt: { type: Date, default: null },
      unlockedBy: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ branchId: 1, role: 1, status: 1 });
UserSchema.index({ department: 1 });

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);

