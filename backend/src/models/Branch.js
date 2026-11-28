const mongoose = require('mongoose');

const BranchSchema = new mongoose.Schema(
  {
    branchId: {
      type: String,
      required: [true, 'Please provide branch ID'],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide branch name'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Please provide branch code'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'Please provide city location'],
      trim: true,
    },
    isHeadquarter: {
      type: Boolean,
      default: false,
    },
    address: {
      type: String,
      default: '',
    },
    phone: {
      type: String,
      default: '+91 22 6194 8800',
    },
    email: {
      type: String,
      default: 'admin@worksync.io',
    },
    gstin: {
      type: String,
      default: '27AAACW8921P1Z5',
    },
    branchHead: {
      type: String,
      default: 'Branch Manager',
    },
    totalStaff: {
      type: Number,
      default: 0,
    },
    coordinates: {
      latitude: { type: Number, default: 19.0760 },
      longitude: { type: Number, default: 72.8777 },
      radiusMeters: { type: Number, default: 150 },
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Branch', BranchSchema);

