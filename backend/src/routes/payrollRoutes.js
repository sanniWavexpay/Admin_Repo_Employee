const express = require('express');
const router = express.Router();
const {
  getPayrollLedger,
  recalculatePayrollCycle,
  adjustPayrollRecord,
  getBankPayoutSheet,
  disburseBatch,
  getMyPayslips,
} = require('../controllers/payrollController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, branchScope } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/', branchScope, getPayrollLedger);
router.post('/recalculate', authorize('super_admin', 'branch_admin'), branchScope, recalculatePayrollCycle);
router.put('/:id/adjust', authorize('super_admin', 'branch_admin'), branchScope, adjustPayrollRecord);
router.get('/bank-payout-sheet', authorize('super_admin', 'branch_admin'), branchScope, getBankPayoutSheet);
router.post('/disburse', authorize('super_admin', 'branch_admin'), branchScope, disburseBatch);
router.get('/my-payslips', getMyPayslips);

module.exports = router;

