const Task = require('../models/Task');
const Team = require('../models/Team');
const User = require('../models/User');
const Leave = require('../models/Leave');

// @desc    Get tasks (role & team-leader scoped)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const query = {};
    let handoverByOwner = new Map();
    let ledTeamIds = [];

    if (req.user.role === 'branch_admin' && task.branchId !== req.user.branchId) {
      return res.status(403).json({ success: false, message: 'Cannot delete tasks from another branch.' });
    }

    if (req.user.role === 'employee') {
      // Check if this employee is a Team Leader of any active teams
      const ledTeams = await Team.find({
        isActive: true,
        'teamLead.employeeCode': req.user.employeeCode,
      })
        .select('_id')
        .lean();

      ledTeamIds = ledTeams.map((t) => String(t._id));

      // Check accepted work handovers assigned specifically to this employee (privacy-scoped)
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const activeHandovers = await Leave.find({
        handoverCode: req.user.employeeCode,
        handoverStatus: 'Accepted',
        status: { $in: ['Pending', 'Approved'] },
        endDate: { $gte: todayStr },
      })
        .select('employeeCode name startDate endDate')
        .lean();

      for (const h of activeHandovers) {
        if (h.employeeCode && !handoverByOwner.has(h.employeeCode)) {
          handoverByOwner.set(h.employeeCode, h);
        }
      }

      const handoverOwnerCodes = Array.from(handoverByOwner.keys());
      const orClauses = [{ employeeCode: req.user.employeeCode }];
      if (ledTeamIds.length > 0) {
        orClauses.push({ teamId: { $in: ledTeams.map((t) => t._id) } });
      }
      if (handoverOwnerCodes.length > 0) {
        orClauses.push({ employeeCode: { $in: handoverOwnerCodes }, status: { $ne: 'Completed' } });
      }
      query.$or = orClauses;
    } else if (req.user.role === 'branch_admin') {
      query.branchId = req.user.branchId;
    } else if (req.query.branchId && req.query.branchId !== 'all') {
      query.branchId = req.query.branchId;
    }

    if (req.query.status && req.query.status !== 'ALL') {
      query.status = req.query.status;
    }

    const rawTasks = await Task.find(query).sort({ createdAt: -1 }).lean();
    const tasks = rawTasks.map((t) => {
      const isOwn = t.employeeCode === req.user.employeeCode;
      const isLedTeam = t.teamId && ledTeamIds.includes(String(t.teamId));
      const hInfo = !isOwn && !isLedTeam ? handoverByOwner.get(t.employeeCode) : null;
      if (hInfo) {
        return {
          ...t,
          isHandoverTask: true,
          handoverFromName: hInfo.name,
          handoverFromCode: hInfo.employeeCode,
          handoverPeriod: `${hInfo.startDate} to ${hInfo.endDate}`,
        };
      }
      return t;
    });

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a task (Individual, Team/Leader Master Task, or Sub-Task delegated by Team Leader)
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const {
      employeeCode,
      assignedTo,
      title,
      project,
      department,
      branchId,
      priority,
      deadline,
      notes,
      teamId,
      parentTaskId,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Task title is required.' });
    }

    let targetEmployee = null;
    let resolvedTeam = null;
    let isTeamTask = false;
    let resolvedParentId = null;
    let resolvedBranchId = branchId || req.user.branchId || 'all';
    let resolvedDepartment = department || 'Engineering';

    // Security: regular employees can only create sub-tasks under a team task they lead
    if (req.user.role === 'employee' && !parentTaskId) {
      return res.status(403).json({
        success: false,
        message: 'Only Admins or Team Leaders (delegating sub-tasks) can create tasks.',
      });
    }

    // Security: branch_admin cannot create tasks in another branch
    if (req.user.role === 'branch_admin') {
      resolvedBranchId = req.user.branchId;
    }

    // Case 1: Sub-task delegated under a Master Team Task (by Team Leader or Admin)
    if (parentTaskId) {
      const parentTask = await Task.findById(parentTaskId);
      if (!parentTask) {
        return res.status(404).json({ success: false, message: 'Parent team task not found.' });
      }
      if (req.user.role === 'branch_admin' && parentTask.branchId !== req.user.branchId) {
        return res.status(403).json({ success: false, message: 'Cannot delegate tasks in another branch.' });
      }
      resolvedParentId = parentTask._id;
      resolvedBranchId = parentTask.branchId || resolvedBranchId;
      resolvedDepartment = parentTask.department || resolvedDepartment;

      if (parentTask.teamId) {
        resolvedTeam = await Team.findById(parentTask.teamId);
        if (req.user.role === 'employee' && (!resolvedTeam || resolvedTeam.teamLead?.employeeCode !== req.user.employeeCode)) {
          return res.status(403).json({
            success: false,
            message: 'Only the Team Leader can delegate sub-tasks under this team task.',
          });
        }
      } else if (req.user.role === 'employee' && parentTask.employeeCode !== req.user.employeeCode) {
        return res.status(403).json({
          success: false,
          message: 'You can only delegate sub-tasks under your own assigned task.',
        });
      }
    }

    // Case 2: Master Task assigned directly to a Team (routed to its Team Leader)
    if (teamId && !parentTaskId) {
      resolvedTeam = await Team.findById(teamId);
      if (!resolvedTeam) {
        return res.status(404).json({ success: false, message: 'Selected team not found.' });
      }
      isTeamTask = true;
      resolvedBranchId = resolvedTeam.branchId || resolvedBranchId;
      resolvedDepartment = resolvedTeam.department || resolvedDepartment;
      targetEmployee = await User.findOne({ employeeCode: resolvedTeam.teamLead.employeeCode })
        .select('_id employeeCode name avatar branchId department')
        .lean();
    } else if (employeeCode) {
      targetEmployee = await User.findOne({ employeeCode: String(employeeCode).trim() })
        .select('_id employeeCode name avatar branchId department')
        .lean();
    } else if (assignedTo) {
      targetEmployee = await User.findOne({ name: String(assignedTo).trim() })
        .select('_id employeeCode name avatar branchId department')
        .lean();
    }

    if (!targetEmployee && req.user.role === 'employee' && !parentTaskId) {
      targetEmployee = req.user;
    }

    if (!targetEmployee) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid Team or Employee assignee.',
      });
    }

    const task = await Task.create({
      userId: targetEmployee._id,
      employeeCode: targetEmployee.employeeCode,
      assignedTo: targetEmployee.name,
      avatar: targetEmployee.avatar || '',
      branchId: targetEmployee.branchId || resolvedBranchId,
      department: resolvedDepartment,
      title: String(title).trim(),
      project: project || (resolvedTeam ? resolvedTeam.name : 'WorkSync Core'),
      priority: priority || 'Normal',
      deadline: deadline || 'Ongoing',
      status: 'In Progress',
      notes: notes || '',
      teamId: resolvedTeam ? resolvedTeam._id : null,
      teamName: resolvedTeam ? resolvedTeam.name : '',
      isTeamTask,
      parentTaskId: resolvedParentId,
      assignedBy: {
        name: req.user.name,
        employeeCode: req.user.employeeCode,
        role: req.user.role,
      },
      updates: notes
        ? [
            {
              authorName: req.user.name,
              authorCode: req.user.employeeCode,
              authorRole: req.user.role,
              message: String(notes).trim(),
              statusSnapshot: 'In Progress',
            },
          ]
        : [],
    });

    res.status(201).json({
      success: true,
      message: isTeamTask
        ? `Team task assigned to ${resolvedTeam.name} (Lead: ${targetEmployee.name})!`
        : resolvedParentId
        ? `Sub-task delegated to ${targetEmployee.name}!`
        : `Task assigned to ${targetEmployee.name}!`,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update task status (and optional progress update note)
// @route   PUT /api/tasks/:id/status
// @access  Private
const updateTaskStatus = async (req, res, next) => {
  try {
    const { status, updateMessage } = req.body || {};

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Security: Branch/Ownership check before updating task status
    if (req.user.role === 'branch_admin' && task.branchId !== req.user.branchId) {
      return res.status(403).json({ success: false, message: 'Cannot modify tasks from another branch.' });
    }
    if (req.user.role === 'employee') {
      const isOwner = task.employeeCode === req.user.employeeCode;
      const isAssigner = task.assignedBy?.employeeCode === req.user.employeeCode;
      if (!isOwner && !isAssigner) {
        return res.status(403).json({ success: false, message: 'You can only update your own or delegated tasks.' });
      }
    }

    const nextStatus =
      status ||
      (task.status === 'In Progress'
        ? 'Under Review'
        : task.status === 'Under Review'
        ? 'Completed'
        : 'In Progress');

    task.status = nextStatus;

    if (updateMessage && String(updateMessage).trim()) {
      task.updates.push({
        authorName: req.user.name,
        authorCode: req.user.employeeCode,
        authorRole: req.user.role,
        message: String(updateMessage).trim(),
        statusSnapshot: nextStatus,
      });
    }

    await task.save();

    res.status(200).json({
      success: true,
      message: `Task updated to "${task.status}"`,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Post a progress update/comment (Employee -> Team Leader, or Team Leader -> Admin)
// @route   POST /api/tasks/:id/updates
// @access  Private
const addTaskUpdate = async (req, res, next) => {
  try {
    const { message } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ success: false, message: 'Update message cannot be empty.' });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Security: Branch/Ownership check before posting task update
    if (req.user.role === 'branch_admin' && task.branchId !== req.user.branchId) {
      return res.status(403).json({ success: false, message: 'Cannot comment on tasks from another branch.' });
    }
    if (req.user.role === 'employee') {
      const isOwner = task.employeeCode === req.user.employeeCode;
      const isAssigner = task.assignedBy?.employeeCode === req.user.employeeCode;
      if (!isOwner && !isAssigner) {
        return res.status(403).json({ success: false, message: 'You can only comment on your own or delegated tasks.' });
      }
    }

    task.updates.push({
      authorName: req.user.name,
      authorCode: req.user.employeeCode,
      authorRole: req.user.role,
      message: String(message).trim(),
      statusSnapshot: task.status,
    });

    await task.save();

    res.status(201).json({
      success: true,
      message: 'Progress update posted!',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task (and its child sub-tasks if master)
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    // Security: Branch/Ownership check before posting task update
    if (req.user.role === 'branch_admin' && task.branchId !== req.user.branchId) {
      return res.status(403).json({ success: false, message: 'Cannot comment on tasks from another branch.' });
    }
    if (req.user.role === 'employee') {
      const isOwner = task.employeeCode === req.user.employeeCode;
      const isAssigner = task.assignedBy?.employeeCode === req.user.employeeCode;
      if (!isOwner && !isAssigner) {
        return res.status(403).json({ success: false, message: 'You can only comment on your own or delegated tasks.' });
      }
    }

    if (req.user.role === 'branch_admin' && task.branchId !== req.user.branchId) {
      return res.status(403).json({ success: false, message: 'Cannot delete tasks from another branch.' });
    }

    if (req.user.role === 'employee') {
      // Employee can delete only if they are Team Leader who created/delegated this sub-task
      const isCreator = task.assignedBy?.employeeCode === req.user.employeeCode;
      if (!isCreator) {
        return res.status(403).json({
          success: false,
          message: 'Only Admins or the assigning Team Leader can delete this task.',
        });
      }
    }

    await Task.deleteMany({ parentTaskId: task._id });
    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task removed.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, createTask, updateTaskStatus, addTaskUpdate, deleteTask };
