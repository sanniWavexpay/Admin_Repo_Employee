const express = require('express');
const router = express.Router();
const {
  getLeaves,
  applyLeave,
  updateLeaveStatus,
  respondHandover,
  getLeaveBalance,
  syncLeaveQuotas,
} = require('../controllers/leaveController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, branchScope } = require('../middleware/roleMiddleware');

router.use(protect);

router
  .route('/')
  .get(branchScope, getLeaves)
  .post(applyLeave);

router.get('/balance', getLeaveBalance);
router.post('/sync-quotas', authorize('super_admin'), syncLeaveQuotas);
router.put('/:id/status', authorize('super_admin', 'branch_admin'), updateLeaveStatus);
router.put('/:id/handover', respondHandover);

module.exports = router;

