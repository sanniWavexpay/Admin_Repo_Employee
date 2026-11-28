const crypto = require('crypto');
const BiometricDevice = require('../models/BiometricDevice');
const User = require('../models/User');
const { executePunchForUser } = require('./attendanceController');

/**
 * Resolve employee by exact employeeCode or numeric suffix (e.g. "2688" -> "EMP-2688").
 */
const findEmployeeForBiometric = async (rawCode) => {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return null;
  let user = await User.findOne({ employeeCode: code });
  if (!user && /^\d+$/.test(code)) {
    user = await User.findOne({ employeeCode: `EMP-${code}` });
  }
  return user;
};

// @desc    List registered biometric hardware terminals (scoped by branch)
// @route   GET /api/attendance/devices
// @access  Private (super_admin, branch_admin)
const getDevices = async (req, res, next) => {
  try {
    const query = {};
    if (req.branchFilter) {
      query.branchId = req.branchFilter;
    } else if (req.query.branchId && req.query.branchId !== 'all') {
      query.branchId = req.query.branchId;
    }

    const devices = await BiometricDevice.find(query).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: devices.length,
      data: devices,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new office thumb/face biometric terminal
// @route   POST /api/attendance/devices
// @access  Private (super_admin, branch_admin)
const createDevice = async (req, res, next) => {
  try {
    const {
      deviceSN,
      gateName,
      deviceModel = 'eSSL / ZKTeco Cloud Push',
      connectionMode = 'Cloud Push (ADMS)',
      lanIp = '',
      branchId,
      branchName,
    } = req.body || {};

    if (!deviceSN || !gateName || !branchId || !branchName) {
      return res.status(400).json({
        success: false,
        message: 'Device Serial Number, Gate Name, and Branch are required.',
      });
    }

    if (req.branchFilter && branchId !== req.branchFilter) {
      return res.status(403).json({
        success: false,
        message: 'Branch Admin can only register biometric terminals for their own branch.',
      });
    }

    const normalizedSN = String(deviceSN).trim().toUpperCase();
    const existing = await BiometricDevice.findOne({ deviceSN: normalizedSN });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Terminal serial ${normalizedSN} is already registered.`,
      });
    }

    const generatedKey = `ws_bio_${crypto.randomBytes(16).toString('hex')}`;
    const device = await BiometricDevice.create({
      deviceSN: normalizedSN,
      gateName: String(gateName).trim(),
      deviceModel: String(deviceModel).trim(),
      connectionMode,
      lanIp: String(lanIp || '').trim(),
      branchId,
      branchName: String(branchName).trim(),
      apiKey: generatedKey,
      status: 'Active',
    });

    res.status(201).json({
      success: true,
      message: `Biometric terminal ${normalizedSN} registered for ${branchName}!`,
      data: device,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update / replace a registered biometric terminal (IP, mode, gate, status, or regenerate API key)
// @route   PUT /api/attendance/devices/:id
// @access  Private (super_admin, branch_admin)
const updateDevice = async (req, res, next) => {
  try {
    const device = await BiometricDevice.findById(req.params.id);
    if (!device) {
      return res.status(404).json({ success: false, message: 'Biometric terminal not found.' });
    }

    if (req.branchFilter && device.branchId !== req.branchFilter) {
      return res.status(403).json({
        success: false,
        message: 'Branch Admin can only modify terminals belonging to their own branch.',
      });
    }

    const {
      deviceSN,
      gateName,
      deviceModel,
      connectionMode,
      lanIp,
      branchId,
      branchName,
      status,
      regenerateKey,
    } = req.body || {};

    if (deviceSN && String(deviceSN).trim().toUpperCase() !== device.deviceSN) {
      const normalizedSN = String(deviceSN).trim().toUpperCase();
      const dup = await BiometricDevice.findOne({ deviceSN: normalizedSN, _id: { $ne: device._id } });
      if (dup) {
        return res.status(400).json({
          success: false,
          message: `Terminal serial ${normalizedSN} is already assigned to another gate.`,
        });
      }
      device.deviceSN = normalizedSN;
    }

    if (gateName !== undefined) device.gateName = String(gateName).trim();
    if (deviceModel !== undefined) device.deviceModel = String(deviceModel).trim();
    if (connectionMode !== undefined) device.connectionMode = connectionMode;
    if (lanIp !== undefined) device.lanIp = String(lanIp).trim();
    if (status !== undefined) device.status = status;

    if (!req.branchFilter && branchId && branchName) {
      device.branchId = branchId;
      device.branchName = String(branchName).trim();
    }

    if (regenerateKey) {
      device.apiKey = `ws_bio_${crypto.randomBytes(16).toString('hex')}`;
    }

    await device.save();
    res.status(200).json({
      success: true,
      message: `Terminal ${device.deviceSN} updated successfully!`,
      data: device,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a registered biometric terminal
// @route   DELETE /api/attendance/devices/:id
// @access  Private (super_admin, branch_admin)
const deleteDevice = async (req, res, next) => {
  try {
    const device = await BiometricDevice.findById(req.params.id);
    if (!device) {
      return res.status(404).json({ success: false, message: 'Biometric terminal not found.' });
    }

    if (req.branchFilter && device.branchId !== req.branchFilter) {
      return res.status(403).json({
        success: false,
        message: 'You can only remove terminals belonging to your own branch.',
      });
    }

    await device.deleteOne();
    res.status(200).json({
      success: true,
      message: `Terminal ${device.deviceSN} removed.`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Hardware Biometric Cloud Push / Local LAN Bridge Webhook
// @route   POST /api/attendance/biometric-webhook
// @access  Device API Key (x-device-key header or apiKey in body)
const biometricWebhook = async (req, res, next) => {
  try {
    const body = req.body || {};
    const deviceSN = String(body.deviceSN || req.headers['x-device-sn'] || '').trim().toUpperCase();
    const apiKey = String(req.headers['x-device-key'] || body.apiKey || '').trim();

    if (!deviceSN || !apiKey) {
      return res.status(401).json({
        success: false,
        message: 'Missing deviceSN or x-device-key authentication.',
      });
    }

    const device = await BiometricDevice.findOne({ deviceSN, status: 'Active' });
    if (!device || device.apiKey !== apiKey) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or inactive biometric terminal credentials.',
      });
    }

    // Support both single-scan payload and batch array (for offline backlog sync / LAN bridge)
    const rawPunches = Array.isArray(body.punches)
      ? body.punches
      : [{ employeeCode: body.employeeCode, punchTime: body.punchTime, action: body.action }];

    if (rawPunches.length === 0) {
      return res.status(400).json({ success: false, message: 'No punch records supplied.' });
    }

    const results = [];
    let acceptedCount = 0;

    for (const item of rawPunches) {
      const empCode = item?.employeeCode;
      const punchTime = item?.punchTime ? new Date(item.punchTime) : new Date();
      if (!empCode) {
        results.push({ employeeCode: null, success: false, message: 'Missing employeeCode' });
        continue;
      }

      const user = await findEmployeeForBiometric(empCode);
      if (!user) {
        results.push({
          employeeCode: empCode,
          success: false,
          message: `No employee found for code ${empCode}`,
        });
        continue;
      }

      const isVisitor = user.branchId && user.branchId !== device.branchId;
      const gateLocation = isVisitor
        ? `${device.branchName} • ${device.gateName} (Visitor)`
        : `${device.branchName} • ${device.gateName}`;

      const outcome = await executePunchForUser({
        user,
        action: item.action || 'BIOMETRIC_SCAN',
        deviceType: 'Biometric Gate',
        note: `Hardware Scan (${device.deviceSN} • ${device.gateName})`,
        forceEarlyExit: true,
        punchDate: isNaN(punchTime.getTime()) ? new Date() : punchTime,
        gateLocation,
      });

      if (outcome.body?.success) {
        acceptedCount += 1;
      }

      results.push({
        employeeCode: user.employeeCode,
        name: user.name,
        status: outcome.httpStatus,
        success: Boolean(outcome.body?.success),
        ignoredDuplicate: Boolean(outcome.body?.ignoredDuplicate),
        message: outcome.body?.message,
      });
    }

    device.lastSyncAt = new Date();
    device.totalScans = Number(device.totalScans || 0) + acceptedCount;
    await device.save();

    return res.status(200).json({
      success: true,
      deviceSN: device.deviceSN,
      branchId: device.branchId,
      processed: results.length,
      accepted: acceptedCount,
      results,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDevices,
  createDevice,
  updateDevice,
  deleteDevice,
  biometricWebhook,
};

