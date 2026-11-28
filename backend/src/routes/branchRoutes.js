const express = require('express');
const router = express.Router();
const { getBranches, createBranch, updateBranchCoordinates } = require('../controllers/branchController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', getBranches);
router.post('/', protect, authorize('super_admin'), createBranch);
router.put('/:id/coordinates', protect, authorize('super_admin', 'branch_admin'), updateBranchCoordinates);

module.exports = router;

