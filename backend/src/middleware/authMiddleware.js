const jwt = require('jsonwebtoken');
const User = require('../models/User');

const getJwtSecret = () => {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production environment');
  }
  return 'worksync_dev_only_local_jwt_secret_change_in_prod';
};

const blockIfInactive = (user, res) => {
  if (user && (user.status === 'Inactive' || user.status === 'Terminated')) {
    res.status(403).json({
      success: false,
      accountInactive: true,
      message: 'Account deactivated. Please contact your Branch Admin / HR to reactivate your account.',
    });
    return true;
  }
  return false;
};

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: Missing Bearer authentication token.',
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token || token.startsWith('jwt_') || token.startsWith('mock_jwt_') || !token.includes('.')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: Invalid authentication token format.',
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded || !decoded.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized: Token payload invalid.',
      });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User belonging to this token no longer exists.',
      });
    }

    // Revoke tokens issued before password change / manual token bump
    if (decoded.tv !== undefined && Number(user.tokenVersion || 0) !== Number(decoded.tv)) {
      return res.status(401).json({
        success: false,
        message: 'Session expired due to password or security change. Please sign in again.',
      });
    }

    if (blockIfInactive(user, res)) return;

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error?.name === 'TokenExpiredError'
          ? 'Session expired. Please sign in again.'
          : 'Not authorized: Token verification failed.',
    });
  }
};

module.exports = { protect, blockIfInactive, getJwtSecret };
