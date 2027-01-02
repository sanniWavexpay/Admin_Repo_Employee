const mongoose = require('mongoose');
const User = require('../models/User');
const Branch = require('../models/Branch');
const AttendancePolicy = require('../models/AttendancePolicy');
const Payroll = require('../models/Payroll');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Loan = require('../models/Loan');
const Task = require('../models/Task');
const Team = require('../models/Team');
const { extractDescriptorFromBase64 } = require('../utils/serverFaceEngine');
const { verifyFaceDescriptor } = require('../utils/faceMatcher');

// Helper: safely resolve employee by Mongo _id or employeeCode
const findEmployeeByIdOrCode = async (idOrCode) => {
  if (!idOrCode) return null;
  if (mongoose.Types.ObjectId.isValid(idOrCode)) {
    const byId = await User.findById(idOrCode);
    if (byId) return byId;
  }
  return User.findOne({ employeeCode: String(idOrCode).trim().toUpperCase() });
};

// Helper: suggest next branch-scoped or default-prefixed employeeCode
const suggestEmployeeCode = async (branchId, policy) => {
  const cfg = policy?.employeeIdConfig || {};
  const mode = cfg.mode === 'custom' ? 'custom' : 'auto_branch';
  const separator = cfg.separator !== undefined ? String(cfg.separator) : '-';
  const paddingDigits = Math.min(6, Math.max(2, Number(cfg.paddingDigits || 3) || 3));

  let prefix = String(cfg.defaultPrefix || 'EMP').trim().toUpperCase() || 'EMP';
  if (mode === 'auto_branch' && branchId && branchId !== 'all') {
    const branch = await Branch.findOne({ branchId }).select('branchId code name').lean();
    if (branch?.code) {
      prefix = String(branch.code).replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
    } else {
      const cleaned = String(branchId).split('_')[0].replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
      if (cleaned) prefix = cleaned;
    }
  }

  const escapedPrefix = `${prefix}${separator}`.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const existing = await User.find({ employeeCode: new RegExp(`^${escapedPrefix}\\d+$`, 'i') })
    .select('employeeCode')
    .lean();

  let maxSeq = 0;
  for (const u of existing) {
    const raw = String(u.employeeCode || '');
    const numPart = parseInt(raw.slice(prefix.length + separator.length), 10);
    if (Number.isFinite(numPart) && numPart > maxSeq) {
      maxSeq = numPart;
    }
  }

  let candidate = `${prefix}${separator}${String(maxSeq + 1).padStart(paddingDigits, '0')}`;
  while (await User.exists({ employeeCode: candidate })) {
    maxSeq += 1;
    candidate = `${prefix}${separator}${String(maxSeq + 1).padStart(paddingDigits, '0')}`;
  }
  return candidate;
};

// @desc    Suggest next Employee ID for a branch based on policy
// @route   GET /api/employees/next-code?branchId=...
// @access  Private (Super Admin & Branch Admin)
const getNextEmployeeCode = async (req, res, next) => {
  try {
    const branchId = req.user.role === 'branch_admin' ? req.user.branchId : (req.query.branchId || 'blr_01');
    const policy = await AttendancePolicy.findOne({ branchId: 'all' }).lean();
    const suggestedCode = await suggestEmployeeCode(branchId, policy);
    res.status(200).json({
      success: true,
      suggestedCode,
      mode: policy?.employeeIdConfig?.mode || 'auto_branch',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all employees (Scoped by role & branch)
// @route   GET /api/employees
// @access  Private (Super Admin & Branch Admin)
const getEmployees = async (req, res, next) => {
  try {
    const query = { role: { $ne: 'super_admin' } };

    // Branch Admin only manages regular employees in their branch (never themselves or peer admins)
    if (req.user?.role === 'branch_admin') {
      query.role = 'employee';
    }

    // Branch isolation: Branch Admin is strictly scoped to their assigned branch
    if (req.branchFilter) {
      query.branchId = req.branchFilter;
    }

    // Search query: name, email, employeeCode, designation (escaped safely to avoid ReDoS)
    if (req.query.search && typeof req.query.search === 'string') {
      const escaped = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escaped, 'i');
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { employeeCode: searchRegex },
        { designation: searchRegex },
      ];
    }

    // Department filter
    if (req.query.department && req.query.department !== 'all') {
      query.department = String(req.query.department);
    }

    // Role filter (never allow branch_admin or query param to bypass role isolation)
    if (req.user?.role === 'super_admin' && req.query.role && req.query.role !== 'all' && req.query.role !== 'super_admin') {
      query.role = String(req.query.role);
    }

    // Status filter
    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }

    const limitNum = Number(req.query.limit);
    let q = User.find(query).sort({ createdAt: -1 });
    if (Number.isFinite(limitNum) && limitNum > 0) {
      q = q.limit(Math.min(100, limitNum));
    }
    const employees = await q;

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Lightweight type-to-suggest employee directory (safe for all authenticated users, capped limit)
// @route   GET /api/employees/directory?search=...&limit=15
// @access  Private
const getEmployeeDirectory = async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    if (!search) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    const searchRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const query = {
      role: { $ne: 'super_admin' },
      $or: [
        { name: searchRegex },
        { employeeCode: searchRegex },
        { designation: searchRegex },
        { department: searchRegex },
      ],
    };

    if (req.query.branchId && req.query.branchId !== 'all') {
      query.branchId = req.query.branchId;
    }

    if (req.query.excludeSelf === 'true' && req.user?.employeeCode) {
      query.employeeCode = { $ne: req.user.employeeCode };
    }

    const limitNum = Math.min(30, Math.max(1, Number(req.query.limit) || 15));
    const employees = await User.find(query)
      .select('employeeCode name designation department branchId branchName avatar')
      .sort({ name: 1 })
      .limit(limitNum)
      .lean();

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register / Add new employee
// @route   POST /api/employees
// @access  Private (Super Admin & Branch Admin)
const createEmployee = async (req, res, next) => {
  try {
    let {
      name,
      email,
      password,
      employeeCode,
      department,
      designation,
      branchId,
      branchName,
      role,
      status,
      salary,
      joiningDate,
      phone,
      emergencyContact,
      currentAddress,
      bloodGroup,
    } = req.body;

    // Security Rule: Branch Admin can only create regular employees (never super_admin or branch_admin)
    if (req.user.role === 'branch_admin' && role && role !== 'employee') {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: Branch Admin can only create Employee accounts.',
      });
    }

    // Security Rule: Branch Admin can only create employee in their own branch
    if (req.user.role === 'branch_admin') {
      branchId = req.user.branchId;
      branchName = req.user.branchName;
    }

    // Resolve branch name if not provided
    if (!branchName && branchId) {
      const b = await Branch.findOne({ branchId });
      branchName = b ? b.name : branchId;
    }

    const activePolicy = await AttendancePolicy.findOne({ branchId: 'all' }).lean();

    // Auto-generate branch-scoped employeeCode if omitted, otherwise normalize custom ID
    employeeCode = employeeCode ? String(employeeCode).trim().toUpperCase() : '';
    if (!employeeCode) {
      employeeCode = await suggestEmployeeCode(branchId || 'blr_01', activePolicy);
    }

    if (password !== undefined && String(password).trim() !== '' && String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Initial password must be at least 6 characters long',
      });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { employeeCode }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An employee with this email or employee code already exists',
      });
    }

    const defaultAvatar = `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(name || employeeCode)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
    const lp = activePolicy?.leavePolicy || {};
    const earnedPL = Number(lp.earnedPL ?? 12);
    const casualCL = Number(lp.casualCL ?? 4);
    const sickSL = Number(lp.sickSL ?? 3);
    const compOff = Number(lp.compOffDefault ?? 0);

    const newEmployee = await User.create({
      name,
      email,
      password: password || 'password123',
      employeeCode,
      avatar: req.body.avatar || defaultAvatar,
      department: department || 'Engineering',
      designation: designation || 'Associate Specialist',
      branchId: branchId || 'blr_01',
      branchName: branchName || 'Bengaluru Tech Park',
      role: role || 'employee',
      status: status || 'Active',
      workMode: req.body.workMode || 'On-Site',
      salary: salary !== undefined && salary !== '' ? Math.max(0, Number(salary) || 0) : 60000,
      joiningDate: joiningDate || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      phone: phone || '',
      emergencyContact: emergencyContact || '',
      currentAddress: currentAddress || '',
      bloodGroup: bloodGroup || '',
      leaveQuotas: {
        earnedPL,
        casualCL,
        sickSL,
        compOff,
        totalQuota: earnedPL + casualCL + sickSL,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Employee registered successfully & corporate ID card issued',
      data: newEmployee,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee records & transfer branch
// @route   PUT /api/employees/:id
// @access  Private (Super Admin & Branch Admin)
const updateEmployee = async (req, res, next) => {
  try {
    let employee = await findEmployeeByIdOrCode(req.params.id);

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // Security Rule: Branch Admin can only modify regular employees in their own branch (or safe self-profile fields)
    const isSelfEdit = String(employee._id) === String(req.user._id || req.user.id);
    if (req.user.role === 'branch_admin') {
      if (employee.branchId !== req.user.branchId) {
        return res.status(403).json({
          success: false,
          message: 'Permission Denied: You cannot modify employees from another branch',
        });
      }
      if (!isSelfEdit && employee.role !== 'employee') {
        return res.status(403).json({
          success: false,
          message: 'Permission Denied: Branch Admin can only modify Employee records.',
        });
      }
      if (req.body.branchId && req.body.branchId !== req.user.branchId) {
        return res.status(403).json({
          success: false,
          message: 'Permission Denied: Inter-branch staff transfer requires Super Admin clearance',
        });
      }
      if (req.body.role && req.body.role !== employee.role) {
        return res.status(403).json({
          success: false,
          message: 'Permission Denied: Branch Admin cannot change user roles.',
        });
      }
    }

    const newPassword = req.body.password ? String(req.body.password) : '';
    if (newPassword && newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long',
      });
    }

    // Strict field allow-list (prevents mass assignment of OTP, tokens, face descriptors, etc.)
    const allowedKeys = [
      'name', 'email', 'employeeCode', 'avatar', 'department', 'designation',
      'status', 'workMode', 'joiningDate', 'salary', 'phone', 'emergencyContact',
      'currentAddress', 'bloodGroup', 'dateOfBirth', 'bio', 'bankDetails',
    ];
    if (req.user.role === 'super_admin') {
      allowedKeys.push('branchId', 'branchName', 'role');
    }

    const updateFields = {};
    for (const key of allowedKeys) {
      if (req.body[key] !== undefined) {
        updateFields[key] = req.body[key];
      }
    }

    // Security Rule: Employees and self-editing Branch Admins cannot change salary, status, role, designation, department, or workMode
    if (req.user.role === 'employee') {
      delete updateFields.salary;
      delete updateFields.status;
      delete updateFields.workMode;
      delete updateFields.designation;
      delete updateFields.department;
      delete updateFields.employeeCode;
    } else if (req.user.role === 'branch_admin' && isSelfEdit) {
      delete updateFields.salary;
      delete updateFields.status;
      delete updateFields.workMode;
      delete updateFields.designation;
      delete updateFields.department;
      delete updateFields.employeeCode;
    }

    if (updateFields.employeeCode !== undefined) {
      const normalizedCode = String(updateFields.employeeCode).trim().toUpperCase();
      if (!normalizedCode) {
        return res.status(400).json({ success: false, message: 'Employee ID cannot be empty' });
      }
      if (normalizedCode !== employee.employeeCode) {
        const duplicate = await User.findOne({ employeeCode: normalizedCode, _id: { $ne: employee._id } });
        if (duplicate) {
          return res.status(400).json({
            success: false,
            message: `Employee ID ${normalizedCode} is already assigned to ${duplicate.name}`,
          });
        }
      }
      updateFields.employeeCode = normalizedCode;
    }

    // Super Admin Branch Transfer: Update branchName as well if branchId changed
    if (updateFields.branchId && updateFields.branchId !== employee.branchId) {
      const b = await Branch.findOne({ branchId: updateFields.branchId });
      if (b) {
        updateFields.branchName = b.name;
      }
    }

    // Merge nested bankDetails safely if supplied
    if (updateFields.bankDetails && typeof updateFields.bankDetails === 'object') {
      const existingBank = employee.bankDetails ? (employee.bankDetails.toObject ? employee.bankDetails.toObject() : { ...employee.bankDetails }) : {};
      const acctNum = updateFields.bankDetails.accountNumber !== undefined ? String(updateFields.bankDetails.accountNumber).trim() : existingBank.accountNumber;
      const bankNm = updateFields.bankDetails.bankName !== undefined ? String(updateFields.bankDetails.bankName).trim() : existingBank.bankName;

      let acctMasked = existingBank.accountMasked;
      if (updateFields.bankDetails.accountMasked) {
        acctMasked = String(updateFields.bankDetails.accountMasked).trim();
      } else if (acctNum) {
        const last4 = acctNum.replace(/\D/g, '').slice(-4) || acctNum.slice(-4);
        const bankPrefix = bankNm ? bankNm.split(' ')[0].toUpperCase() : 'ACCT';
        acctMasked = `${bankPrefix} •••• ${last4}`;
      }

      updateFields.bankDetails = {
        ...existingBank,
        ...updateFields.bankDetails,
        ...(acctMasked ? { accountMasked: acctMasked } : {}),
      };
    }

    const oldCode = employee.employeeCode;
    const oldName = employee.name;
    const oldAvatar = employee.avatar;
    const oldDepartment = employee.department;
    const oldDesignation = employee.designation;
    const oldBranchId = employee.branchId;
    const oldBranchName = employee.branchName;
    const oldBankMasked = employee.bankDetails?.accountMasked;

    employee = await User.findByIdAndUpdate(employee._id, { $set: updateFields }, {
      new: true,
      runValidators: true,
    });

    if (newPassword) {
      const doc = await User.findById(employee._id).select('+password');
      doc.password = newPassword;
      doc.tokenVersion = Number(doc.tokenVersion || 0) + 1;
      await doc.save();
    }

    // Cascade updated profile details across all related collections
    const identityChanged =
      employee.employeeCode !== oldCode ||
      employee.name !== oldName ||
      employee.avatar !== oldAvatar ||
      employee.department !== oldDepartment ||
      employee.designation !== oldDesignation ||
      employee.branchId !== oldBranchId ||
      employee.branchName !== oldBranchName ||
      employee.bankDetails?.accountMasked !== oldBankMasked;

    if (identityChanged && oldCode) {
      const baseSync = {
        employeeCode: employee.employeeCode,
        name: employee.name,
        avatar: employee.avatar,
        department: employee.department,
        branchId: employee.branchId,
        branchName: employee.branchName,
      };
      const payrollSync = {
        ...baseSync,
        designation: employee.designation,
        ...(employee.bankDetails?.accountMasked
          ? { bankAccountMasked: employee.bankDetails.accountMasked }
          : {}),
      };
      const taskSync = {
        employeeCode: employee.employeeCode,
        assignedTo: employee.name,
        avatar: employee.avatar,
        department: employee.department,
        branchId: employee.branchId,
      };

      await Promise.all([
        Payroll.updateMany({ employeeCode: oldCode }, { $set: payrollSync }),
        Attendance.updateMany({ employeeCode: oldCode }, { $set: baseSync }),
        Leave.updateMany({ employeeCode: oldCode }, { $set: baseSync }),
        Leave.updateMany({ handoverCode: oldCode }, { $set: { handoverCode: employee.employeeCode, handoverName: employee.name } }),
        Loan.updateMany({ employeeCode: oldCode }, { $set: baseSync }),
        Task.updateMany({ employeeCode: oldCode }, { $set: taskSync }),
        Team.updateMany(
          { 'teamLead.employeeCode': oldCode },
          {
            $set: {
              'teamLead.employeeCode': employee.employeeCode,
              'teamLead.name': employee.name,
              'teamLead.designation': employee.designation,
              'teamLead.avatar': employee.avatar,
            },
          }
        ),
        Team.updateMany(
          { 'members.employeeCode': oldCode },
          {
            $set: {
              'members.$[m].employeeCode': employee.employeeCode,
              'members.$[m].name': employee.name,
              'members.$[m].designation': employee.designation,
              'members.$[m].avatar': employee.avatar,
            },
          },
          { arrayFilters: [{ 'm.employeeCode': oldCode }] }
        ),
      ]);
    }

    res.status(200).json({
      success: true,
      message: 'Employee profile & records updated successfully',
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (Super Admin only)
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await findEmployeeByIdOrCode(req.params.id);

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // Safety: Cannot delete self
    if (employee._id.toString() === req.user.id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own active administrator account' });
    }

    await employee.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Employee record safely removed from system',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Enroll or reset AI face biometric descriptor & reference photo for an employee
// @route   POST /api/employees/:id/enroll-face
// @access  Private (Super Admin, Branch Admin, or Self)
const enrollFace = async (req, res, next) => {
  try {
    // Load faceDescriptor explicitly because schema marks it select: false
    const rawEmp = await findEmployeeByIdOrCode(req.params.id);
    const employee = rawEmp ? await User.findById(rawEmp._id).select('+faceDescriptor +faceImageUrl') : null;
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    const isSelf = req.user && req.user.id && employee._id.toString() === req.user.id.toString();
    const isAdmin = req.user && (req.user.role === 'super_admin' || req.user.role === 'branch_admin');
    if (!isSelf && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: Only Admin or the employee themselves can enroll face data.',
      });
    }

    if (req.user.role === 'branch_admin' && !isSelf && employee.branchId !== req.user.branchId) {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: Cannot enroll face for an employee outside your branch.',
      });
    }

    const { faceDescriptor, faceImageUrl, reset } = req.body || {};
    if (reset === true) {
      if (!isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Permission Denied: Only Super Admin or Branch Admin can reset an employee Face ID.',
        });
      }
      employee.faceDescriptor = [];
      employee.faceImageUrl = '';
      employee.faceEnrolledAt = null;
      await employee.save();
      return res.status(200).json({
        success: true,
        message: 'Face biometric enrollment reset successfully.',
        data: employee,
      });
    }

    // Anti-Buddy-Punching Lock: Once an employee enrolls Face ID, they cannot self-replace it
    if (!isAdmin && Array.isArray(employee.faceDescriptor) && employee.faceDescriptor.length >= 64) {
      return res.status(403).json({
        success: false,
        faceLocked: true,
        message:
          'Security Lock: Your Face ID is already enrolled and permanently locked! Contact Branch Admin or Super Admin to reset it.',
      });
    }

    const validDescriptor =
      Array.isArray(faceDescriptor) &&
      faceDescriptor.length >= 64 &&
      faceDescriptor.every((n) => typeof n === 'number' && Number.isFinite(n));
    const validImage = typeof faceImageUrl === 'string' && faceImageUrl.trim().length > 20;
    if (!validDescriptor && !validImage) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid faceDescriptor array or faceImageUrl snapshot.',
      });
    }

    let resolvedDescriptor = validDescriptor ? faceDescriptor.map((n) => Number(n)) : null;

    // If Mobile sends a camera JPEG without a client-side descriptor, extract 128-D vector on server
    if (!resolvedDescriptor && validImage) {
      const extracted = await extractDescriptorFromBase64(faceImageUrl);
      if (!extracted.detected || !Array.isArray(extracted.descriptor)) {
        return res.status(400).json({
          success: false,
          noFaceDetected: true,
          message: 'No human face detected in camera! Please face the camera in good lighting and try again.',
        });
      }
      resolvedDescriptor = extracted.descriptor;
    }

    // Duplicate Face Guard: Prevent one person's face from being enrolled on multiple employee accounts
    if (resolvedDescriptor) {
      const others = await User.find({
        _id: { $ne: employee._id },
        'faceDescriptor.63': { $exists: true },
      }).select('name employeeCode faceDescriptor');
      for (const other of others) {
        const dup = verifyFaceDescriptor(other.faceDescriptor, resolvedDescriptor, 0.48);
        if (dup.matched) {
          return res.status(409).json({
            success: false,
            duplicateFace: true,
            message: `Duplicate Face Blocked! This face is already registered to ${other.name} (${other.employeeCode}).`,
          });
        }
      }
      employee.faceDescriptor = resolvedDescriptor;
    }
    if (validImage) {
      employee.faceImageUrl = faceImageUrl.trim();
    }
    employee.faceEnrolledAt = new Date();
    await employee.save();

    res.status(200).json({
      success: true,
      message: 'AI Face Biometric signature enrolled & locked!',
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Block or unlock an employee's Face Punch for today (Super Admin / Branch Admin)
// @route   PATCH /api/employees/:id/face-lock
// @access  Private (Super Admin, Branch Admin)
const toggleFaceLock = async (req, res, next) => {
  try {
    const employee = await findEmployeeByIdOrCode(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    if (req.user.role === 'branch_admin' && (employee.branchId !== req.user.branchId || employee.role !== 'employee')) {
      return res.status(403).json({
        success: false,
        message: 'Permission Denied: Cannot manage face lock outside your branch or for admins.',
      });
    }

    const blocked = Boolean(req.body?.blocked);
    const todayKey = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

    employee.faceLockState = {
      dateKey: todayKey,
      failedAttempts: blocked ? 5 : 0,
      isBlockedToday: blocked,
      blockedAt: blocked ? new Date() : null,
      unlockedBy: blocked ? '' : (req.user?.name || req.user?.email || 'Admin'),
    };
    await employee.save();

    res.status(200).json({
      success: true,
      message: blocked
        ? `Face Punch blocked for ${employee.name} today.`
        : `Face Punch unlocked & attempts reset for ${employee.name}!`,
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin set / reset an employee's login password
// @route   PATCH /api/employees/:id/password
// @access  Private (Super Admin & Branch Admin)
const resetEmployeePassword = async (req, res, next) => {
  try {
    const employee = await findEmployeeByIdOrCode(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    if (req.user.role === 'branch_admin') {
      if (employee.branchId !== req.user.branchId || employee.role !== 'employee') {
        return res.status(403).json({
          success: false,
          message: 'Permission Denied: Branch Admin can only reset passwords for employees in their own branch',
        });
      }
    }

    const { newPassword } = req.body || {};
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long',
      });
    }

    const doc = await User.findById(employee._id).select('+password');
    doc.password = String(newPassword);
    doc.tokenVersion = Number(doc.tokenVersion || 0) + 1;
    await doc.save();

    res.status(200).json({
      success: true,
      message: `Login password updated for ${employee.name} (${employee.employeeCode}).`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getEmployees,
  getEmployeeDirectory,
  getNextEmployeeCode,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  enrollFace,
  toggleFaceLock,
  resetEmployeePassword,
};

