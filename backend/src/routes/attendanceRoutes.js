const express = require('express');
const router = express.Router();
const {
  getPolicy,
  updatePolicy,
  getPunchLogs,
  getAttendanceSummary,
  punchToggle,
  getTodayStatus,
  submitRegularization,
  reviewRegularization,
  forcePunchOutAllActive,
} = require('../controllers/attendanceController');
const {
  getDevices,
  createDevice,
  updateDevice,
  deleteDevice,
  biometricWebhook,
} = require('../controllers/biometricDeviceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, branchScope } = require('../middleware/roleMiddleware');

// Hardware Biometric Cloud-Push / Local LAN Bridge Webhook (Auth via x-device-key)
router.post('/biometric-webhook', biometricWebhook);

router.use(protect);

// Company Shift & Attendance Policy
router.get('/policy', getPolicy);
router.put('/policy', authorize('super_admin'), updatePolicy);

// Biometric Hardware Terminals Registry
router.get('/devices', authorize('super_admin', 'branch_admin'), branchScope, getDevices);
router.post('/devices', authorize('super_admin', 'branch_admin'), branchScope, createDevice);
router.put('/devices/:id', authorize('super_admin', 'branch_admin'), branchScope, updateDevice);
router.delete('/devices/:id', authorize('super_admin', 'branch_admin'), branchScope, deleteDevice);

// Attendance Logs, Summary & Live Punch Engine
router.get('/', branchScope, getPunchLogs);
router.get('/summary', branchScope, getAttendanceSummary);
router.get('/today', getTodayStatus);
router.post('/punch', punchToggle);
router.post('/force-punch-out-all', authorize('super_admin'), forcePunchOutAllActive);

// Attendance Regularization Workflow
router.post('/regularize', submitRegularization);
router.post('/:id/regularize', submitRegularization);
router.put('/:id/regularize-review', authorize('super_admin', 'branch_admin'), reviewRegularization);

module.exports = router;
