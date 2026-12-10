const express = require('express');
const router = express.Router();
const { login, faceLogin, checkFacePosition, getMe, updateProfile, forgotPassword, resetPassword, changePassword, getBranchAdmins } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.get('/branch-admins', getBranchAdmins);
router.post('/check-face-position', checkFacePosition);

router.post('/login', login);
router.post('/face-login', faceLogin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

module.exports = router;

