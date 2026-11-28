/**
 * Grant access to specific roles
 * Example: authorize('super_admin', 'branch_admin')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: User role '${req.user ? req.user.role : 'unauthenticated'}' is not authorized to access this route`,
      });
    }
    next();
  };
};

/**
 * Branch Isolation Scope Middleware
 * Ensures Branch Admin can NEVER query or mutate data of another branch.
 * Super Admin retains full consolidated cross-branch privileges.
 */
const branchScope = (req, res, next) => {
  if (req.user && req.user.role === 'branch_admin') {
    // Force branchId to user's assigned branch
    req.branchFilter = req.user.branchId;
  } else if (req.user && req.user.role === 'super_admin') {
    // Super admin can filter by query parameter or view all
    const requestedBranch = req.query.branchId;
    req.branchFilter = requestedBranch && requestedBranch !== 'all' ? requestedBranch : null;
  } else {
    // Regular employee is scoped to their own branch
    req.branchFilter = req.user ? req.user.branchId : null;
  }
  next();
};

module.exports = { authorize, branchScope };

