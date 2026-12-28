const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Branch = require('../models/Branch');
const AttendancePolicy = require('../models/AttendancePolicy');
const Payroll = require('../models/Payroll');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Loan = require('../models/Loan');
const Task = require('../models/Task');
const Team = require('../models/Team');
const { verifyFaceDescriptor } = require('../utils/faceMatcher');
const { extractDescriptorFromBase64, detectFacePresenceFromBase64 } = require('../utils/serverFaceEngine');

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'worksync_enterprise_jwt_super_secret_key_2026_hrms',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '30d',
    }
  );
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password, expectedRole, expectedBranchId } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide corporate email and password',
      });
    }

    // Check user exists (include password for comparison)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials: No account found with this email',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials: Password does not match',
      });
    }

    if (user.status === 'Inactive') {
      return res.status(403).json({
        success: false,
        message: 'Account suspended/deactivated. Please contact HR or Super Admin.',
      });
    }

    // Strict Role-Tab Check: Prevent logging into Super Admin / Branch Admin / Employee from wrong tab
    if (expectedRole && user.role !== expectedRole) {
      const roleLabels = {
        super_admin: 'Super Admin',
        branch_admin: 'Branch Admin',
        employee: 'Employee',
      };
      const actualLabel = roleLabels[user.role] || user.role;
      return res.status(403).json({
        success: false,
        roleMismatch: true,
        message: `Please select the "${actualLabel}" tab for this email ID!`,
      });
    }

    if (expectedRole === 'branch_admin' && expectedBranchId && user.branchId !== expectedBranchId) {
      return res.status(403).json({
        success: false,
        branchMismatch: true,
        message: `Branch Mismatch! This Branch Admin belongs to ${user.branchName}. Please select the matching branch.`,
      });
    }

    // Check if Web Login requires AI Face Verification
    const policy = await AttendancePolicy.findOne({ branchId: 'all' }).lean();
    const bioPolicy = policy?.biometricPolicy || {};
    const hasEnrolledFace = Array.isArray(user.faceDescriptor) && user.faceDescriptor.length >= 64;

    let faceMatchConfidence = null;
    if (bioPolicy.requireFaceForWebLogin && hasEnrolledFace) {
      const liveDesc = req.body?.faceDescriptor;
      if (!Array.isArray(liveDesc) || liveDesc.length < 64) {
        return res.status(200).json({
          success: true,
          requiresFaceVerification: true,
          message: 'Password verified. Please complete AI Face Scan to unlock your workspace.',
          faceUser: {
            id: user._id,
            name: user.name,
            employeeCode: user.employeeCode,
            role: user.role,
          },
        });
      }

      const threshold = Number(bioPolicy.faceMatchThreshold || 0.52);
      const check = verifyFaceDescriptor(user.faceDescriptor, liveDesc, threshold);
      if (!check.matched) {
        return res.status(401).json({
          success: false,
          faceMismatch: true,
          confidencePct: check.confidencePct,
          message: `AI Face Verification Failed (${check.confidencePct}% match). Identity does not match enrolled employee photo.`,
        });
      }
      faceMatchConfidence = check.confidencePct;
    }

    // Strip password from returned user object
    user.password = undefined;

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user,
      faceMatchConfidence,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.status(200).json({
      success: true,
      user,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee / user personal profile & KYC bank info
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const {
      name,
      avatar,
      phone,
      emergencyContact,
      currentAddress,
      bloodGroup,
      dateOfBirth,
      bio,
      bankDetails,
    } = req.body;

    const oldName = user.name;
    const oldAvatar = user.avatar;
    const oldBankMasked = user.bankDetails?.accountMasked;

    if (name !== undefined && String(name).trim().length >= 2) {
      user.name = String(name).trim();
    }
    if (avatar !== undefined && String(avatar).trim()) {
      user.avatar = String(avatar).trim();
    }
    if (phone !== undefined) user.phone = String(phone).trim();
    if (emergencyContact !== undefined) user.emergencyContact = String(emergencyContact).trim();
    if (currentAddress !== undefined) user.currentAddress = String(currentAddress).trim();
    if (bloodGroup !== undefined) user.bloodGroup = String(bloodGroup).trim();
    if (dateOfBirth !== undefined) user.dateOfBirth = String(dateOfBirth).trim();
    if (bio !== undefined) user.bio = String(bio).trim();

    // Safely merge bank & statutory details if supplied
    if (bankDetails && typeof bankDetails === 'object') {
      const existingBank = user.bankDetails ? user.bankDetails.toObject ? user.bankDetails.toObject() : { ...user.bankDetails } : {};
      const acctNum = bankDetails.accountNumber !== undefined ? String(bankDetails.accountNumber).trim() : existingBank.accountNumber;
      const bankNm = bankDetails.bankName !== undefined ? String(bankDetails.bankName).trim() : existingBank.bankName;

      let acctMasked = existingBank.accountMasked;
      if (bankDetails.accountMasked !== undefined && bankDetails.accountMasked) {
        acctMasked = String(bankDetails.accountMasked).trim();
      } else if (acctNum) {
        const last4 = acctNum.replace(/\D/g, '').slice(-4) || acctNum.slice(-4);
        const bankPrefix = bankNm ? bankNm.split(' ')[0].toUpperCase() : 'ACCT';
        acctMasked = `${bankPrefix} •••• ${last4}`;
      }

      user.bankDetails = {
        ...existingBank,
        ...(bankDetails.bankName !== undefined ? { bankName: bankNm } : {}),
        ...(bankDetails.accountNumber !== undefined ? { accountNumber: acctNum } : {}),
        ...(acctMasked ? { accountMasked: acctMasked } : {}),
        ...(bankDetails.ifscCode !== undefined ? { ifscCode: String(bankDetails.ifscCode).trim().toUpperCase() } : {}),
        ...(bankDetails.panNumber !== undefined ? { panNumber: String(bankDetails.panNumber).trim().toUpperCase() } : {}),
        ...(bankDetails.uanNumber !== undefined ? { uanNumber: String(bankDetails.uanNumber).trim() } : {}),
        ...(bankDetails.pfNumber !== undefined ? { pfNumber: String(bankDetails.pfNumber).trim().toUpperCase() } : {}),
      };
    }

    const updatedUser = await user.save();

    // Cascade updated name / avatar / bank details across all related collections
    const identityChanged =
      updatedUser.name !== oldName ||
      updatedUser.avatar !== oldAvatar ||
      updatedUser.bankDetails?.accountMasked !== oldBankMasked;

    if (identityChanged && updatedUser.employeeCode) {
      const empCode = updatedUser.employeeCode;
      const baseSync = {
        name: updatedUser.name,
        avatar: updatedUser.avatar,
      };
      const payrollSync = {
        ...baseSync,
        ...(updatedUser.bankDetails?.accountMasked
          ? { bankAccountMasked: updatedUser.bankDetails.accountMasked }
          : {}),
      };
      const taskSync = {
        assignedTo: updatedUser.name,
        avatar: updatedUser.avatar,
      };

      await Promise.all([
        Payroll.updateMany({ employeeCode: empCode }, { $set: payrollSync }),
        Attendance.updateMany({ employeeCode: empCode }, { $set: baseSync }),
        Leave.updateMany({ employeeCode: empCode }, { $set: baseSync }),
        Leave.updateMany({ handoverCode: empCode }, { $set: { handoverName: updatedUser.name } }),
        Loan.updateMany({ employeeCode: empCode }, { $set: baseSync }),
        Task.updateMany({ employeeCode: empCode }, { $set: taskSync }),
        Team.updateMany(
          { 'teamLead.employeeCode': empCode },
          {
            $set: {
              'teamLead.name': updatedUser.name,
              'teamLead.avatar': updatedUser.avatar,
            },
          }
        ),
        Team.updateMany(
          { 'members.employeeCode': empCode },
          {
            $set: {
              'members.$[m].name': updatedUser.name,
              'members.$[m].avatar': updatedUser.avatar,
            },
          },
          { arrayFilters: [{ 'm.employeeCode': empCode }] }
        ),
      ]);
    }

    res.status(200).json({
      success: true,
      message: 'Profile records synchronized with database successfully',
      user: updatedUser,
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Initiate Password Reset (Send OTP)
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide corporate work email address',
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No registered workforce account found with this corporate email address',
      });
    }

    // Generate 6-digit OTP code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expireTime = new Date(Date.now() + 15 * 60 * 1000); // 15 mins validity

    user.resetPasswordOTP = otp;
    user.resetPasswordExpire = expireTime;
    await user.save();

    res.status(200).json({
      success: true,
      message: `Verification code generated successfully for ${user.name}.`,
      otp, // Provided in response for easy demonstration & verification
      email: user.email,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password with OTP
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, verification code (OTP), and new password are required',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters in length',
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found',
      });
    }

    if (!user.resetPasswordOTP || user.resetPasswordOTP !== otp.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code (OTP). Please check and try again.',
      });
    }

    if (user.resetPasswordExpire && new Date() > new Date(user.resetPasswordExpire)) {
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new OTP.',
      });
    }

    // Set new password (triggers UserSchema pre-save bcrypt hash)
    user.password = newPassword;
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully! You can now log in with your new password.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change logged-in user's own password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.',
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.',
      });
    }

    const user = await User.findById(req.user.id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    const isMatch = await user.matchPassword(String(currentPassword));
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = String(newPassword);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully! Use your new password on next sign-in.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List active branch admins synced with their branch names for login selector
// @route   GET /api/auth/branch-admins
// @access  Public
const getBranchAdmins = async (req, res, next) => {
  try {
    const [branches, admins] = await Promise.all([
      Branch.find({ status: { $ne: 'Inactive' } }).select('branchId name').lean(),
      User.find({ role: 'branch_admin', status: { $ne: 'Inactive' } })
        .select('name email branchId branchName')
        .lean(),
    ]);

    const branchMap = new Map(branches.map((b) => [b.branchId, b.name]));
    const list = admins.map((a) => ({
      branchId: a.branchId,
      branchName: branchMap.get(a.branchId) || a.branchName || a.branchId,
      adminName: a.name,
      adminEmail: a.email,
    }));

    res.status(200).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

// @desc    Biometric Face Login (1:1 if email given, or 1:N across enrolled active DB users)
// @route   POST /api/auth/face-login
// @access  Public
const faceLogin = async (req, res, next) => {
  try {
    const { faceSnapshotBase64, email } = req.body || {};
    if (!faceSnapshotBase64 || typeof faceSnapshotBase64 !== 'string' || faceSnapshotBase64.length < 40) {
      return res.status(400).json({
        success: false,
        message: 'Camera face snapshot is required for Face Login.',
      });
    }

    const extracted = await extractDescriptorFromBase64(faceSnapshotBase64);
    if (!extracted.detected || !Array.isArray(extracted.descriptor)) {
      return res.status(400).json({
        success: false,
        noFaceDetected: true,
        message: 'No human face detected in camera! Look directly at the camera in good lighting.',
      });
    }

    const query = {
      status: { $ne: 'Inactive' },
      'faceDescriptor.63': { $exists: true },
    };
    if (email && String(email).trim()) {
      query.email = String(email).trim().toLowerCase();
    }

    const candidates = await User.find(query).select('+faceDescriptor');
    let bestUser = null;
    let bestDistance = Infinity;
    let bestConfidence = 0;

    for (const candidate of candidates) {
      const check = verifyFaceDescriptor(candidate.faceDescriptor, extracted.descriptor, 0.48);
      if (check.matched && check.distance !== null && check.distance < bestDistance) {
        bestDistance = check.distance;
        bestConfidence = check.confidencePct;
        bestUser = candidate;
      }
    }

    if (!bestUser) {
      return res.status(401).json({
        success: false,
        faceNotRecognized: true,
        message:
          'Face not recognized in database! You are new or Face ID is not enrolled yet. Please Sign In with Email & Password or contact Admin.',
      });
    }

    const token = generateToken(bestUser._id);
    res.status(200).json({
      success: true,
      confidencePct: bestConfidence,
      token,
      user: {
        id: bestUser._id,
        name: bestUser.name,
        email: bestUser.email,
        role: bestUser.role,
        employeeCode: bestUser.employeeCode,
        branchId: bestUser.branchId,
        branchName: bestUser.branchName,
        designation: bestUser.designation,
        department: bestUser.department,
        workMode: bestUser.workMode,
        salary: bestUser.salary,
        avatar: bestUser.avatar,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lightweight live face-presence check for Mobile camera alignment HUD
// @route   POST /api/auth/check-face-position
// @access  Public
const checkFacePosition = async (req, res) => {
  try {
    const { faceSnapshotBase64 } = req.body || {};
    const result = await detectFacePresenceFromBase64(faceSnapshotBase64);
    res.status(200).json({ success: true, detected: Boolean(result.detected) });
  } catch {
    res.status(200).json({ success: true, detected: false });
  }
};

module.exports = { login, faceLogin, checkFacePosition, getMe, updateProfile, forgotPassword, resetPassword, changePassword, getBranchAdmins };

