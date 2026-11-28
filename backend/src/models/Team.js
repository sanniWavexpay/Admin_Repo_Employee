const mongoose = require('mongoose');

const TeamMemberSubSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    employeeCode: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    designation: { type: String, default: '' },
    avatar: { type: String, default: '' },
  },
  { _id: false }
);

const TeamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a team name'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    branchId: {
      type: String,
      required: true,
      default: 'all',
      index: true,
    },
    branchName: {
      type: String,
      default: 'All Branches',
      trim: true,
    },
    department: {
      type: String,
      default: 'Engineering',
      trim: true,
    },
    teamLead: {
      type: TeamMemberSubSchema,
      required: true,
    },
    members: {
      type: [TeamMemberSubSchema],
      default: [],
    },
    createdBy: {
      name: { type: String, default: '' },
      employeeCode: { type: String, default: '' },
      role: { type: String, default: '' },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

TeamSchema.index({ 'teamLead.employeeCode': 1 });
TeamSchema.index({ 'members.employeeCode': 1 });

module.exports = mongoose.model('Team', TeamSchema);

