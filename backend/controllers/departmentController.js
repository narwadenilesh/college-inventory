// controllers/departmentController.js
import Department from '../models/Department.js';

/**
 * Get all departments
 * @route GET /api/departments
 * @access Public
 */
export const getDepartments = async (req, res) => {
  try {
    const depts = await Department.find();
    res.json(depts);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: err.message });
  }
};

/**
 * Add a new department
 * @route POST /api/departments/add
 * @access Public
 */
export const addDepartment = async (req, res) => {
  try {
    const dept = new Department(req.body);
    await dept.save();
    res.status(201).json(dept);
  } catch (err) {
    console.error(err.message);
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Department already exists' });
    }
    res.status(500).json({ message: err.message });
  }
};
