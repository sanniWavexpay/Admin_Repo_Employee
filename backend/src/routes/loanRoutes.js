const express = require('express');
const router = express.Router();
const {
  getLoans,
  applyLoan,
  updateLoanStatus,
} = require('../controllers/loanController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, branchScope } = require('../middleware/roleMiddleware');

router.use(protect);

router
  .route('/')
  .get(branchScope, getLoans)
  .post(applyLoan);

router.put('/:id/status', authorize('super_admin', 'branch_admin'), updateLoanStatus);

module.exports = router;

