// controllers/hodController.js
import Lab from '../models/Lab.js';
import Inventory from '../models/Inventory.js';

/**
 * Get all labs for a department (HOD view)
 * @route GET /api/hod/labs/:department
 * @access Private
 */

export const getLabsByDepartment = async (req, res) => {
  try {
    const labs = await Lab.find({ department: req.params.department });
    res.json(labs);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Failed to fetch labs', error: error.message });
  }
};

/**
 * Get all inventory items for a specific lab
 * @route GET /api/hod/lab/:labId/inventory
 * @access Private
 */
export const getInventoryByLab = async (req, res) => {
  try {
    const inventory = await Inventory.find({ lab: req.params.labId })
      .populate('lab', 'name department')
      .populate('addedBy', 'name');
    res.json(inventory);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Failed to fetch inventory', error: error.message });
  }
};