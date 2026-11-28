const Department = require('../models/Department');
const User = require('../models/User');
const Team = require('../models/Team');
const Task = require('../models/Task');

const STARTER_DEPARTMENTS = [
  { name: 'Engineering', code: 'ENG', description: 'Software, Product & Technical R&D' },
  { name: 'HR & Talent', code: 'HR', description: 'People Operations, Hiring & Compliance' },
  { name: 'Finance & Accounts', code: 'FIN', description: 'Payroll, Taxation & Accounting' },
  { name: 'Sales & Marketing', code: 'SLS', description: 'Growth, Partnerships & Revenue' },
  { name: 'Operations', code: 'OPS', description: 'Branch Logistics & Administration' },
];

// @desc    Get all active departments (seeds starter defaults only if collection is empty)
// @route   GET /api/departments
// @access  Private / Public
const getDepartments = async (req, res, next) => {
  try {
    const count = await Department.countDocuments();
    if (count === 0) {
      await Department.insertMany(STARTER_DEPARTMENTS);
    }

    const departments = await Department.find({ isActive: true }).sort({ name: 1 }).lean();

    res.status(200).json({
      success: true,
      count: departments.length,
      data: departments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new department
// @route   POST /api/departments
// @access  Private (super_admin, branch_admin)
const createDepartment = async (req, res, next) => {
  try {
    if (!['super_admin', 'branch_admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Only Admins can create departments.' });
    }

    const { name, code, description } = req.body || {};
    const cleanName = String(name || '').trim();
    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({ success: false, message: 'Department name must be at least 2 characters.' });
    }

    const existing = await Department.findOne({ name: new RegExp(`^${cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    if (existing) {
      return res.status(400).json({ success: false, message: `Department "${existing.name}" already exists.` });
    }

    const autoCode =
      String(code || '').trim().toUpperCase() ||
      cleanName
        .replace(/[^a-zA-Z0-9]/g, '')
        .slice(0, 4)
        .toUpperCase();

    const dept = await Department.create({
      name: cleanName,
      code: autoCode,
      description: String(description || '').trim(),
      createdBy: req.user.name || req.user.employeeCode || '',
    });

    res.status(201).json({
      success: true,
      message: `Department "${dept.name}" created!`,
      data: dept,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a department
// @route   PUT /api/departments/:id
// @access  Private (super_admin, branch_admin)
const updateDepartment = async (req, res, next) => {
  try {
    if (!['super_admin', 'branch_admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Only Admins can update departments.' });
    }

    const dept = await Department.findById(req.params.id);
    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    const oldName = dept.name;
    const { name, code, description } = req.body || {};
    if (name !== undefined && String(name).trim()) dept.name = String(name).trim();
    if (code !== undefined) dept.code = String(code).trim().toUpperCase();
    if (description !== undefined) dept.description = String(description).trim();

    await dept.save();

    if (oldName !== dept.name) {
      await Promise.all([
        User.updateMany({ department: oldName }, { $set: { department: dept.name } }),
        Team.updateMany({ department: oldName }, { $set: { department: dept.name } }),
        Task.updateMany({ department: oldName }, { $set: { department: dept.name } }),
      ]);
    }

    res.status(200).json({
      success: true,
      message: `Department "${dept.name}" updated!`,
      data: dept,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a department
// @route   DELETE /api/departments/:id
// @access  Private (super_admin, branch_admin)
const deleteDepartment = async (req, res, next) => {
  try {
    if (!['super_admin', 'branch_admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Only Admins can delete departments.' });
    }

    const dept = await Department.findById(req.params.id);
    if (!dept) {
      return res.status(404).json({ success: false, message: 'Department not found.' });
    }

    await dept.deleteOne();

    res.status(200).json({
      success: true,
      message: `Department "${dept.name}" removed.`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDepartments, createDepartment, updateDepartment, deleteDepartment };

