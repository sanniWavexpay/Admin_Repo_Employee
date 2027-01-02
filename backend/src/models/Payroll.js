const mongoose = require('mongoose');

const PayrollSchema = new mongoose.Schema(
  {
    payrollId: {
      type: String,
      required: true,
      unique: true,
      default: () => `PAY-${Math.floor(1000 + Math.random() * 9000)}`,
    },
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
    designation: {
      type: String,
      required: true,
      trim: true,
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
    cycleMonth: {
      type: String,
      required: true,
      default: 'November 2026',
    },
    cycleYearMonth: {
      type: String,
      default: '',
    },
    monthlyGrossConfigured: {
      type: Number,
      default: 0,
    },
    basisDays: {
      type: Number,
      default: 30,
    },
    paidDays: {
      type: Number,
      default: 30,
    },
    presentDays: {
      type: Number,
      default: 0,
    },
    paidLeaveDays: {
      type: Number,
      default: 0,
    },
    halfDaysCount: {
      type: Number,
      default: 0,
    },
    lateMarksCount: {
      type: Number,
      default: 0,
    },
    missedOutCount: {
      type: Number,
      default: 0,
    },
    uninformedAbsentDays: {
      type: Number,
      default: 0,
    },
    sandwichDays: {
      type: Number,
      default: 0,
    },
    halfDayLeaveOffsetDays: {
      type: Number,
      default: 0,
    },
    halfDayLeaveSyncedToBalance: {
      type: Boolean,
      default: false,
    },
    lopDays: {
      type: Number,
      default: 0,
    },
    manualLopOverride: {
      type: Number,
      default: null,
    },
    lopDeduction: {
      type: Number,
      default: 0,
    },
    overtimeHours: {
      type: Number,
      default: 0,
    },
    overtimePay: {
      type: Number,
      default: 0,
    },
    manualBonus: {
      type: Number,
      default: 0,
    },
    manualDeduction: {
      type: Number,
      default: 0,
    },
    adjustmentReason: {
      type: String,
      default: '',
    },
    reconciliationNote: {
      type: String,
      default: '',
    },
    basicSalary: {
      type: Number,
      required: true,
      default: 45000,
    },
    hraAllowance: {
      type: Number,
      default: 20000,
    },
    specialAllowance: {
      type: Number,
      default: 15000,
    },
    pfDeduction: {
      type: Number,
      default: 5400,
    },
    tdsDeduction: {
      type: Number,
      default: 6200,
    },
    loanEmiDeduction: {
      type: Number,
      default: 0,
    },
    netPayable: {
      type: Number,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Processing', 'On Hold'],
      default: 'Processing',
    },
    paymentDate: {
      type: String,
      default: null,
    },
    bankAccountMasked: {
      type: String,
      default: 'HDFC •••• 4892',
    },
    neftBatchRef: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

PayrollSchema.index({ branchId: 1, cycleMonth: 1 });
PayrollSchema.index({ employeeCode: 1, cycleMonth: 1 }, { unique: true });

module.exports = mongoose.model('Payroll', PayrollSchema);

