const mongoose = require('mongoose');

const HolidaySchema = new mongoose.Schema(
  {
    holidayId: {
      type: String,
      required: true,
      unique: true,
      default: () => `hol_${Date.now()}`,
    },
    name: {
      type: String,
      required: [true, 'Please provide holiday name'],
      trim: true,
    },
    date: {
      type: String,
      required: true,
    },
    isoDate: {
      type: String,
      default: '',
    },
    day: {
      type: String,
      required: true,
    },
    month: {
      type: String,
      required: true,
    },
    monthShort: {
      type: String,
      required: true,
      uppercase: true,
    },
    year: {
      type: Number,
      default: 2026,
    },
    type: {
      type: String,
      enum: [
        'Gazetted National',
        'Regional State',
        'Company Shutdown',
        'Optional Floating',
      ],
      default: 'Gazetted National',
    },
    branches: {
      type: String,
      default: 'All National Branches',
    },
    branchId: {
      type: String,
      default: 'all',
    },
    approvalStatus: {
      type: String,
      enum: ['Confirmed', 'Pending_Review', 'Cancelled'],
      default: 'Confirmed',
    },
    confirmedBy: {
      type: String,
      default: '',
    },
    confirmedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Holiday', HolidaySchema);

