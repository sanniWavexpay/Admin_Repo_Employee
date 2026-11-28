const mongoose = require('mongoose');

const TaskUpdateSubSchema = new mongoose.Schema(
  {
    authorName: { type: String, required: true },
    authorCode: { type: String, default: '' },
    authorRole: { type: String, default: 'employee' },
    message: { type: String, required: true, trim: true },
    statusSnapshot: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const TaskSchema = new mongoose.Schema(
  {
    taskId: {
      type: String,
      required: true,
      unique: true,
      default: () => `tsk_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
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
    assignedTo: {
      type: String,
      default: '',
      trim: true,
    },
    avatar: {
      type: String,
      default: '',
    },
    branchId: {
      type: String,
      default: 'all',
      index: true,
    },
    department: {
      type: String,
      default: 'Engineering',
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide task description / title'],
      trim: true,
    },
    project: {
      type: String,
      required: true,
      default: 'WorkSync Core Web',
    },
    priority: {
      type: String,
      enum: ['Urgent', 'High', 'Medium', 'Normal', 'Low'],
      default: 'Normal',
    },
    deadline: {
      type: String,
      required: true,
      default: 'Today, 06:00 PM',
    },
    status: {
      type: String,
      enum: ['In Progress', 'Under Review', 'Completed', 'Overdue'],
      default: 'In Progress',
    },
    notes: {
      type: String,
      default: '',
    },
    teamId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
      index: true,
    },
    teamName: {
      type: String,
      default: '',
    },
    isTeamTask: {
      type: Boolean,
      default: false,
    },
    parentTaskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
      index: true,
    },
    assignedBy: {
      name: { type: String, default: '' },
      employeeCode: { type: String, default: '' },
      role: { type: String, default: '' },
    },
    updates: {
      type: [TaskUpdateSubSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

TaskSchema.index({ employeeCode: 1, status: 1 });

module.exports = mongoose.model('Task', TaskSchema);
