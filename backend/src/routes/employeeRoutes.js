const express = require('express');
const router = express.Router();
const {
  getEmployees,
  getEmployeeDirectory,
  getNextEmployeeCode,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  enrollFace,
  toggleFaceLock,
  resetEmployeePassword,
} = require('../controllers/employeeController');
const { protect } = require('../middleware/authMiddleware');
const { authorize, branchScope } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/directory', getEmployeeDirectory);
router.get('/next-code', authorize('super_admin', 'branch_admin'), getNextEmployeeCode);

router
  .route('/')
  .get(authorize('super_admin', 'branch_admin'), branchScope, getEmployees)
  .post(authorize('super_admin', 'branch_admin'), createEmployee);

router
  .route('/:id')
  .put(authorize('super_admin', 'branch_admin'), updateEmployee)
  .delete(authorize('super_admin'), deleteEmployee);

router.post('/:id/enroll-face', enrollFace);
router.patch('/:id/face-lock', authorize('super_admin', 'branch_admin'), toggleFaceLock);
router.patch('/:id/password', authorize('super_admin', 'branch_admin'), resetEmployeePassword);

module.exports = router;

