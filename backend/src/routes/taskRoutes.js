const express = require('express');
const router = express.Router();
const {
  getTasks,
  createTask,
  updateTaskStatus,
  addTaskUpdate,
  deleteTask,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/').get(getTasks).post(authorize('super_admin', 'branch_admin', 'employee'), createTask);
router.put('/:id/status', updateTaskStatus);
router.post('/:id/updates', addTaskUpdate);
router.delete('/:id', deleteTask);

module.exports = router;
