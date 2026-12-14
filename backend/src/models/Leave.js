const mongoose = require('mongoose');

const LeaveSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    employeeCode: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    avatar: {
      type: String,
      default: '/assets/img/modern-ai-image/user-1.jpg',
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    branchId: {
      type: String,
      required: true,
      trim: true,
    },
    branchName: {
      type: String,
      required: true,
      trim: true,
    },
    leaveType: {
      type: String,
      required: true,
      trim: true,
      default: 'Casual Leave (CL)',
    },
    typeBadge: {
      type: String,
      default: 'bg-primary-subtle text-primary',
    },
    startDate: {
      type: String,
      required: [true, 'Please provide leave start date'],
    },
    endDate: {
      type: String,
      required: [true, 'Please provide leave end date'],
    },
    days: {
      type: Number,
      required: true,
      min: 0.5,
      default: 1,
    },
    reason: {
      type: String,
      required: [true, 'Please provide reason for leave application'],
      trim: true,
    },
    remainingQuota: {
      type: Number,
      default: 10,
    },
    totalQuota: {
      type: Number,
      default: 18,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    appliedOn: {
      type: String,
      default: () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    },
    reviewedBy: {
      type: String,
      default: null,
    },
    reviewRemarks: {
      type: String,
      default: '',
    },
    handoverCode: {
      type: String,
      default: '',
      trim: true,
    },
    handoverName: {
      type: String,
      default: '',
      trim: true,
    },
    handoverStatus: {
      type: String,
      enum: ['None', 'Pending', 'Accepted', 'Declined'],
      default: 'None',
    },
    handoverRespondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

LeaveSchema.index({ branchId: 1, status: 1 });
LeaveSchema.index({ employeeCode: 1 });

module.exports = mongoose.model('Leave', LeaveSchema);

