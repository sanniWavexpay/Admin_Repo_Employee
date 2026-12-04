const express = require('express');
const router = express.Router();
const {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  enrollFace,
} = require('../controllers/employeeController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, branchScope } = require('../middleware/roleMiddleware');

router.use(protect);

router
  .route('/')
  .get(authorize('super_admin', 'branch_admin'), branchScope, getEmployees)
  .post(authorize('super_admin', 'branch_admin'), createEmployee);

router
  .route('/:id')
  .put(authorize('super_admin', 'branch_admin'), updateEmployee)
  .delete(authorize('super_admin'), deleteEmployee);

router.post('/:id/enroll-face', enrollFace);

module.exports = router;

