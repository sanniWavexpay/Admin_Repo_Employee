const mongoose = require('mongoose');

const BiometricDeviceSchema = new mongoose.Schema(
  {
    deviceSN: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    gateName: {
      type: String,
      required: true,
      trim: true,
    },
    deviceModel: {
      type: String,
      default: 'eSSL / ZKTeco Cloud Push',
      trim: true,
    },
    connectionMode: {
      type: String,
      enum: ['Cloud Push (ADMS)', 'Local LAN Bridge'],
      default: 'Cloud Push (ADMS)',
    },
    lanIp: {
      type: String,
      default: '',
      trim: true,
    },
    branchId: {
      type: String,
      required: true,
      index: true,
    },
    branchName: {
      type: String,
      required: true,
      trim: true,
    },
    apiKey: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
    lastSyncAt: {
      type: Date,
      default: null,
    },
    totalScans: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('BiometricDevice', BiometricDeviceSchema);

