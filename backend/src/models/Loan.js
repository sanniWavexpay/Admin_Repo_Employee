const mongoose = require('mongoose');

const LoanSchema = new mongoose.Schema(
  {
    loanId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      default: () => `LN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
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
    loanType: {
      type: String,
      required: true,
      trim: true,
      default: 'Salary Advance',
    },
    principalAmount: {
      type: Number,
      required: [true, 'Please provide principal loan amount'],
      min: 500,
    },
    interestRateAnnualPct: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalPayable: {
      type: Number,
      default: 0,
    },
    monthlyEMI: {
      type: Number,
      required: true,
    },
    tenureMonths: {
      type: Number,
      required: true,
      min: 1,
      max: 60,
      default: 4,
    },
    monthsPaid: {
      type: Number,
      default: 0,
    },
    disbursedDate: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ['Active', 'Pending', 'Settled', 'Rejected'],
      default: 'Pending',
    },
    autoPayrollDeduct: {
      type: Boolean,
      default: true,
    },
    notes: {
      type: String,
      default: '',
    },
    appliedOn: {
      type: String,
      default: () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    },
    approvedBy: {
      type: String,
      default: null,
    },
    disbursementMode: {
      type: String,
      enum: ['NEFT', 'IMPS', 'UPI', 'Cash', 'Cheque', ''],
      default: '',
    },
    utrNumber: {
      type: String,
      default: '',
      trim: true,
    },
    disbursementNote: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

LoanSchema.index({ branchId: 1, status: 1 });
LoanSchema.index({ employeeCode: 1 });

module.exports = mongoose.model('Loan', LoanSchema);

