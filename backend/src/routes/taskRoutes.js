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

router.use(protect);

router.route('/').get(getTasks).post(createTask);
router.put('/:id/status', updateTaskStatus);
router.post('/:id/updates', addTaskUpdate);
router.delete('/:id', deleteTask);

module.exports = router;
