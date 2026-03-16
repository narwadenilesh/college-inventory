// middleware/roles.js

/**
 * Middleware to check if user has admin role
 */
export const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
};

/**
 * Middleware to check if user has HOD role
 */
export const isHOD = (req, res, next) => {
  if (req.user && req.user.role === 'hod') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. HOD privileges required.' });
};

/**
 * Middleware to check if user has Lab Incharge role
 */
export const isLabIncharge = (req, res, next) => {
  if (req.user && req.user.role === 'lab_incharge') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Lab Incharge privileges required.' });
};

/**
 * Middleware to check if user has Lab Assistant role
 */
export const isLabAssistant = (req, res, next) => {
  if (req.user && req.user.role === 'lab_assistant') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Lab Assistant privileges required.' });
};

/**
 * Middleware to check if user has Admin or HOD role
 */
export const isAdminOrHOD = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'hod')) {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Admin or HOD privileges required.' });
};

/**
 * Middleware to check if user has Admin, HOD, or Lab Incharge role
 */
export const isAdminOrHODOrLabIncharge = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'hod' || req.user.role === 'lab_incharge')) {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Insufficient privileges.' });
};
