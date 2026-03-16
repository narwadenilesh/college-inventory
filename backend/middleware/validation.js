// middleware/validation.js
import mongoose from 'mongoose';

/**
 * Validation middleware for common validations
 */

/**
 * Validate MongoDB ObjectId
 */
export const validateObjectId = (req, res, next) => {
  // Check all params for ObjectId
  const params = Object.keys(req.params);
  for (const param of params) {
    if (param.includes('id') || param.includes('Id')) {
      if (!mongoose.Types.ObjectId.isValid(req.params[param])) {
        return res.status(400).json({ 
          message: `Invalid ${param} format` 
        });
      }
    }
  }
  
  next();
};

/**
 * Validate required fields in request body
 */
export const validateRequiredFields = (fields) => {
  return (req, res, next) => {
    const missingFields = [];
    
    for (const field of fields) {
      if (!req.body[field]) {
        missingFields.push(field);
      }
    }
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Missing required fields: ${missingFields.join(', ')}`
      });
    }
    next();
  };
};

/**
 * Validate enum values
 */
export const validateEnum = (field, allowedValues) => {
  return (req, res, next) => {
    if (req.body[field] && !allowedValues.includes(req.body[field])) {
      return res.status(400).json({
        message: `Invalid ${field}. Must be one of: ${allowedValues.join(', ')}`
      });
    }
    next();
  };
};
