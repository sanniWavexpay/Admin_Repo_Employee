const express = require('express');
const router = express.Router();
const {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require('../controllers/departmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', getDepartments);
router.post('/', protect, authorize('super_admin'), createDepartment);
router.put('/:id', protect, authorize('super_admin'), updateDepartment);
router.delete('/:id', protect, authorize('super_admin'), deleteDepartment);

module.exports = router;

