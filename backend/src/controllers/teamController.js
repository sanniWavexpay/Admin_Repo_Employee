const Team = require('../models/Team');
const User = require('../models/User');
const Branch = require('../models/Branch');

async function resolveUserSnapshot(employeeCode) {
  const user = await User.findOne({ employeeCode: String(employeeCode).trim() })
    .select('_id employeeCode name designation avatar branchId branchName department')
    .lean();
  if (!user) return null;
  return {
    userId: user._id,
    employeeCode: user.employeeCode,
    name: user.name,
    designation: user.designation || user.department || 'Staff',
    avatar: user.avatar || '',
    branchId: user.branchId,
    branchName: user.branchName,
  };
}

// @desc    Get teams (scoped by role: super_admin = all/branch, branch_admin = branch, employee = led or member)
// @route   GET /api/teams
// @access  Private
const getTeams = async (req, res, next) => {
  try {
    const query = { isActive: true };

    if (req.user.role === 'employee') {
      query.$or = [
        { 'teamLead.employeeCode': req.user.employeeCode },
        { 'members.employeeCode': req.user.employeeCode },
      ];
    } else if (req.user.role === 'branch_admin') {
      query.branchId = req.user.branchId;
    } else if (req.query.branchId && req.query.branchId !== 'all') {
      query.branchId = req.query.branchId;
    }

    const teams = await Team.find(query).sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      count: teams.length,
      data: teams,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a team & assign Team Leader + members
// @route   POST /api/teams
// @access  Private (super_admin, branch_admin)
const createTeam = async (req, res, next) => {
  try {
    if (!['super_admin', 'branch_admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only Super Admin or Branch Admin can create teams.',
      });
    }

    const { name, description, branchId, branchName, department, teamLeadCode, memberCodes = [] } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Team name is required.' });
    }
    if (!teamLeadCode) {
      return res.status(400).json({ success: false, message: 'Please select a Team Leader.' });
    }

    const lead = await resolveUserSnapshot(teamLeadCode);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Selected Team Leader not found.' });
    }

    const uniqueMemberCodes = Array.from(
      new Set((Array.isArray(memberCodes) ? memberCodes : []).map((c) => String(c).trim()).filter(Boolean))
    ).filter((c) => c !== lead.employeeCode);

    const memberDocs = await Promise.all(uniqueMemberCodes.map(resolveUserSnapshot));
    const validMembers = memberDocs.filter(Boolean).map(({ userId, employeeCode, name: mName, designation, avatar }) => ({
      userId,
      employeeCode,
      name: mName,
      designation,
      avatar,
    }));

    const resolvedBranchId =
      req.user.role === 'branch_admin'
        ? req.user.branchId
        : branchId && branchId !== 'all'
        ? branchId
        : lead.branchId || 'all';

    let resolvedBranchName = branchName || lead.branchName || 'All Branches';
    if (resolvedBranchId && resolvedBranchId !== 'all') {
      const branchDoc = await Branch.findOne({ branchId: resolvedBranchId }).select('name').lean();
      if (branchDoc?.name) {
        resolvedBranchName = branchDoc.name;
      }
    }

    const team = await Team.create({
      name: String(name).trim(),
      description: String(description || '').trim(),
      branchId: resolvedBranchId,
      branchName: resolvedBranchName,
      department: department || 'Engineering',
      teamLead: {
        userId: lead.userId,
        employeeCode: lead.employeeCode,
        name: lead.name,
        designation: lead.designation,
        avatar: lead.avatar,
      },
      members: validMembers,
      createdBy: {
        name: req.user.name,
        employeeCode: req.user.employeeCode,
        role: req.user.role,
      },
    });

    res.status(201).json({
      success: true,
      message: `Team "${team.name}" created with ${team.teamLead.name} as Team Leader!`,
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update team details, leader, or members
// @route   PUT /api/teams/:id
// @access  Private (super_admin, branch_admin)
const updateTeam = async (req, res, next) => {
  try {
    if (!['super_admin', 'branch_admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only Super Admin or Branch Admin can update teams.',
      });
    }

    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (req.user.role === 'branch_admin' && team.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'Branch Admin can only modify teams in their own branch.',
      });
    }

    const { name, description, department, branchId, teamLeadCode, memberCodes } = req.body;

    if (name !== undefined && String(name).trim()) team.name = String(name).trim();
    if (description !== undefined) team.description = String(description).trim();
    if (department !== undefined) team.department = String(department).trim();

    if (req.user.role === 'super_admin' && branchId && branchId !== 'all') {
      team.branchId = branchId;
      const branchDoc = await Branch.findOne({ branchId }).select('name').lean();
      if (branchDoc?.name) team.branchName = branchDoc.name;
    }

    if (teamLeadCode) {
      const lead = await resolveUserSnapshot(teamLeadCode);
      if (!lead) {
        return res.status(404).json({ success: false, message: 'Selected Team Leader not found.' });
      }
      team.teamLead = {
        userId: lead.userId,
        employeeCode: lead.employeeCode,
        name: lead.name,
        designation: lead.designation,
        avatar: lead.avatar,
      };
    }

    if (Array.isArray(memberCodes)) {
      const leadCode = team.teamLead.employeeCode;
      const uniqueCodes = Array.from(new Set(memberCodes.map((c) => String(c).trim()).filter(Boolean))).filter(
        (c) => c !== leadCode
      );
      const memberDocs = await Promise.all(uniqueCodes.map(resolveUserSnapshot));
      team.members = memberDocs
        .filter(Boolean)
        .map(({ userId, employeeCode, name: mName, designation, avatar }) => ({
          userId,
          employeeCode,
          name: mName,
          designation,
          avatar,
        }));
    }

    await team.save();

    res.status(200).json({
      success: true,
      message: `Team "${team.name}" updated successfully.`,
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a team
// @route   DELETE /api/teams/:id
// @access  Private (super_admin, branch_admin)
const deleteTeam = async (req, res, next) => {
  try {
    if (!['super_admin', 'branch_admin'].includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete teams.' });
    }

    const team = await Team.findById(req.params.id);
    if (!team) {
      return res.status(404).json({ success: false, message: 'Team not found.' });
    }

    if (req.user.role === 'branch_admin' && team.branchId !== req.user.branchId) {
      return res.status(403).json({ success: false, message: 'Cannot delete teams from another branch.' });
    }

    await team.deleteOne();

    res.status(200).json({
      success: true,
      message: `Team "${team.name}" removed.`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTeams, createTeam, updateTeam, deleteTeam };

