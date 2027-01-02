const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema(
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
    date: {
      type: String,
      required: true,
      default: () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }),
    },
    firstIn: {
      type: String,
      default: '--',
    },
    lastOut: {
      type: String,
      default: 'Active on Duty',
    },
    shiftStart: {
      type: String,
      default: '09:30 AM',
    },
    shiftEnd: {
      type: String,
      default: '06:30 PM',
    },
    totalHours: {
      type: String,
      default: '00h 00m',
    },
    secondsElapsed: {
      type: Number,
      default: 0,
    },
    grossMinutes: {
      type: Number,
      default: 0,
    },
    netWorkMinutes: {
      type: Number,
      default: 0,
    },
    lunchMinutes: {
      type: Number,
      default: 0,
    },
    quickExitMinutes: {
      type: Number,
      default: 0,
    },
    officialDutyMinutes: {
      type: Number,
      default: 0,
    },
    excessBreakMinutes: {
      type: Number,
      default: 0,
    },
    overtimeMinutes: {
      type: Number,
      default: 0,
    },
    graceUsed: {
      type: Boolean,
      default: false,
    },
    latePenaltyHalfDay: {
      type: Boolean,
      default: false,
    },
    cumulativeLateCount: {
      type: Number,
      default: 0,
    },
    leaveContext: {
      type: String,
      enum: ['None', 'Half Day - First Half', 'Half Day - Second Half', 'Full Day Leave', 'Holiday Working', 'Week-Off Working'],
      default: 'None',
    },
    currentState: {
      type: String,
      enum: ['NOT_STARTED', 'WORKING', 'ON_LUNCH', 'ON_QUICK_BREAK', 'ON_OFFICIAL_DUTY', 'SHIFT_ENDED', 'MISSED_OUT'],
      default: 'WORKING',
    },
    status: {
      type: String,
      enum: ['On Time', 'Late Mark', 'Half Day', 'On Leave', 'Absent', 'Missed Out', 'Holiday Work', 'Regularized'],
      default: 'On Time',
    },
    statusBadge: {
      type: String,
      default: 'bg-success-subtle text-success',
    },
    lateMins: {
      type: Number,
      default: 0,
    },
    deviceType: {
      type: String,
      enum: ['Biometric Gate', 'Mobile GPS Punch', 'Web Portal'],
      default: 'Web Portal',
    },
    punchLogs: [
      {
        time: { type: String, required: true },
        type: { type: String, enum: ['IN', 'OUT'], required: true },
        category: {
          type: String,
          enum: ['WORK_IN', 'LUNCH_OUT', 'LUNCH_IN', 'QUICK_OUT', 'QUICK_IN', 'OFFICIAL_OUT', 'OFFICIAL_IN', 'WORK_OUT', 'RESUME_IN', 'BIOMETRIC_SCAN'],
          default: 'WORK_IN',
        },
        note: { type: String, default: '' },
        device: { type: String, default: 'Web Portal' },
        location: { type: String, default: 'Office' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    regularization: {
      status: {
        type: String,
        enum: ['None', 'Pending', 'Approved', 'Rejected'],
        default: 'None',
      },
      requestType: {
        type: String,
        enum: ['Missed Punch-Out', 'Late Mark Waiver', 'Official Duty / Courier', 'Break Excess / Time Fix', 'Short Hours Waiver', ''],
        default: '',
      },
      requestedFirstIn: { type: String, default: '' },
      requestedLastOut: { type: String, default: '' },
      reason: { type: String, default: '' },
      requestedAt: { type: Date },
      reviewedBy: { type: String, default: '' },
      reviewRemarks: { type: String, default: '' },
      reviewedAt: { type: Date },
    },
  },
  {
    timestamps: true,
  }
);

// Composite index for fast lookups per employee per day
AttendanceSchema.index({ employeeCode: 1, date: 1 }, { unique: true });
AttendanceSchema.index({ branchId: 1, date: 1 });

module.exports = mongoose.model('Attendance', AttendanceSchema);

