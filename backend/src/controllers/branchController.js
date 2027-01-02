const Branch = require('../models/Branch');
const User = require('../models/User');
const BiometricDevice = require('../models/BiometricDevice');

// @desc    Get all branches with live headcount, active biometric gates & branch admin from MongoDB
// @route   GET /api/branches
// @access  Public or Protected
const getBranches = async (req, res, next) => {
  try {
    const [branches, staffAgg, gateAgg, branchAdmins] = await Promise.all([
      Branch.find().sort({ isHeadquarter: -1, createdAt: 1 }).lean(),
      User.aggregate([
        { $match: { status: { $nin: ['Inactive', 'Terminated'] } } },
        { $group: { _id: '$branchId', count: { $sum: 1 } } },
      ]),
      BiometricDevice.aggregate([
        { $match: { status: 'Active' } },
        { $group: { _id: '$branchId', count: { $sum: 1 } } },
      ]),
      User.find({ role: 'branch_admin', status: { $nin: ['Inactive', 'Terminated'] } })
        .select('branchId name designation avatar')
        .lean(),
    ]);

    const staffMap = Object.fromEntries(staffAgg.map((s) => [s._id, s.count]));
    const gateMap = Object.fromEntries(gateAgg.map((g) => [g._id, g.count]));
    const adminMap = {};
    for (const adm of branchAdmins) {
      if (adm.branchId && !adminMap[adm.branchId]) {
        adminMap[adm.branchId] = adm;
      }
    }

    const enriched = branches.map((b) => {
      const liveHeadcount = staffMap[b.branchId] ?? 0;
      const liveGates = gateMap[b.branchId] ?? 0;
      const realAdmin = adminMap[b.branchId];
      return {
        ...b,
        totalStaff: liveHeadcount,
        onlineGates: liveGates,
        punchDevices: liveGates,
        branchAdminInfo: realAdmin
          ? {
              name: realAdmin.name,
              title: realAdmin.designation || 'Branch Admin',
              avatar: realAdmin.avatar || '',
            }
          : {
              name: b.branchHead || 'Unassigned',
              title: 'Branch Head',
              avatar: '',
            },
      };
    });

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new branch
// @route   POST /api/branches
// @access  Private (Super Admin only)
const createBranch = async (req, res, next) => {
  try {
    let { branchId, name, code, city, isHeadquarter, address, phone, contactPhone, email, gstin, branchHead } = req.body;

    if (!name || !code || !city) {
      return res.status(400).json({
        success: false,
        message: 'Branch name, code, and city are required',
      });
    }

    code = String(code).trim().toUpperCase();
    branchId = branchId ? String(branchId).trim() : `br_${code.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;

    const existing = await Branch.findOne({ $or: [{ branchId }, { code }] });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A branch with this ID or Code already exists',
      });
    }

    const branch = await Branch.create({
      branchId,
      name: String(name).trim(),
      code,
      city: String(city).trim(),
      isHeadquarter: isHeadquarter || false,
      address: address || `${city}, India`,
      phone: phone || contactPhone || '+91 22 6194 8800',
      email: email || `${city.toLowerCase().replace(/\s+/g, '')}.office@worksync.io`,
      gstin,
      branchHead: branchHead || 'Branch Manager',
    });

    res.status(201).json({
      success: true,
      message: 'New branch location registered successfully',
      data: branch,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update branch GPS geofence coordinates
// @route   PUT /api/branches/:id/coordinates
// @access  Private (Super Admin or own Branch Admin)
const updateBranchCoordinates = async (req, res, next) => {
  try {
    const { latitude, longitude, radiusMeters = 150 } = req.body || {};
    const lat = Number(latitude);
    const lng = Number(longitude);
    const radius = Math.max(25, Math.min(5000, Number(radiusMeters) || 150));

    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({
        success: false,
        message: 'Valid GPS latitude (-90..90) and longitude (-180..180) are required.',
      });
    }

    const branch = await Branch.findOne({ branchId: req.params.id });
    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch not found.' });
    }

    if (req.user.role === 'branch_admin' && req.user.branchId !== branch.branchId) {
      return res.status(403).json({
        success: false,
        message: 'Branch Admin can only update GPS coordinates for their own branch.',
      });
    }

    branch.coordinates = { latitude: lat, longitude: lng, radiusMeters: radius };
    await branch.save();

    res.status(200).json({
      success: true,
      message: `Office Gate GPS updated for ${branch.name} (${radius}m geofence).`,
      data: branch,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBranches, createBranch, updateBranchCoordinates };

