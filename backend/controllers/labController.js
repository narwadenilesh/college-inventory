// controllers/labController.js
import Lab from '../models/Lab.js';
import mongoose from 'mongoose';

/**
 * Get all labs
 * @route GET /api/lab
 * @access Public
 */
export const getAllLabs = async (req, res) => {
  try {
    const labs = await Lab.find()
      .populate('inCharge', 'name email')
      .populate('assistants', 'name email');
    res.json(labs);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Get lab by ID
 * @route GET /api/lab/:id
 * @access Public
 */
export const getLabById = async (req, res) => {
  try {
    const lab = await Lab.findById(req.params.id)
      .populate('inCharge', 'name email')
      .populate('assistants', 'name email');
    
    if (!lab) {
      return res.status(404).json({ message: 'Lab not found' });
    }
    
    res.json(lab);
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Lab not found' });
    }
    
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Create a new lab
 * @route POST /api/lab
 * @access Private (Admin/HOD only)
 */
export const createLab = async (req, res) => {
  try {
    const { name, department, labnumber, capacity, inCharge, assistants } = req.body;
    
    const newLab = new Lab({
      name,
      department,
      labnumber,
      capacity,
      inCharge,
      assistants: assistants || []
    });
    
    const lab = await newLab.save();
    
    const populatedLab = await Lab.findById(lab._id)
      .populate('inCharge', 'name email')
      .populate('assistants', 'name email');
    
    res.status(201).json(populatedLab);
  } catch (err) {
    console.error(err.message);
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Lab number already exists' });
    }
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Update a lab
 * @route PUT /api/lab/:id
 * @access Private (Admin/HOD only)
 */
export const updateLab = async (req, res) => {
  try {
    const { name, department, labnumber, capacity, inCharge, assistants } = req.body;
    
    // Build lab object
    const labFields = {};
    if (name) labFields.name = name;
    if (department) labFields.department = department;
    if (labnumber) labFields.labnumber = labnumber;
    if (capacity) labFields.capacity = capacity;
    if (inCharge) labFields.inCharge = inCharge;
    if (assistants) labFields.assistants = assistants;
    
    let lab = await Lab.findById(req.params.id);
    
    if (!lab) {
      return res.status(404).json({ message: 'Lab not found' });
    }
    
    lab = await Lab.findByIdAndUpdate(
      req.params.id,
      { $set: labFields },
      { new: true }
    )
    .populate('inCharge', 'name email')
    .populate('assistants', 'name email');
    
    res.json(lab);
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Lab not found' });
    }
    
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Delete a lab
 * @route DELETE /api/lab/:id
 * @access Private (Admin/HOD only)
 */
export const deleteLab = async (req, res) => {
  try {
    const lab = await Lab.findById(req.params.id);
    
    if (!lab) {
      return res.status(404).json({ message: 'Lab not found' });
    }
    
    await Lab.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Lab removed' });
  } catch (err) {
    console.error(err.message);
    
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Lab not found' });
    }
    
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Add assistant to lab
 * @route POST /api/lab/:id/assistants
 * @access Private (Admin/HOD/Lab Incharge)
 */
export const addAssistant = async (req, res) => {
  try {
    const { assistantId } = req.body;
    
    if (!assistantId) {
      return res.status(400).json({ message: 'Assistant ID is required' });
    }
    
    const lab = await Lab.findById(req.params.id);
    
    if (!lab) {
      return res.status(404).json({ message: 'Lab not found' });
    }
    
    // Check if assistant already assigned
    if (lab.assistants && lab.assistants.includes(assistantId)) {
      return res.status(400).json({ message: 'Assistant already assigned to this lab' });
    }
    
    // Add assistant to lab
    lab.assistants = lab.assistants || [];
    lab.assistants.push(assistantId);
    await lab.save();
    
    const updatedLab = await Lab.findById(req.params.id)
      .populate('inCharge', 'name email')
      .populate('assistants', 'name email');
    
    res.json(updatedLab);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Remove assistant from lab
 * @route DELETE /api/lab/:id/assistants/:assistantId
 * @access Private (Admin/HOD/Lab Incharge)
 */
export const removeAssistant = async (req, res) => {
  try {
    const lab = await Lab.findById(req.params.id);
    
    if (!lab) {
      return res.status(404).json({ message: 'Lab not found' });
    }
    
    // Check if assistant is assigned
    if (!lab.assistants || !lab.assistants.includes(req.params.assistantId)) {
      return res.status(400).json({ message: 'Assistant not assigned to this lab' });
    }
    
    // Remove assistant from lab
    lab.assistants = lab.assistants.filter(assistant => 
      assistant.toString() !== req.params.assistantId
    );
    await lab.save();
    
    const updatedLab = await Lab.findById(req.params.id)
      .populate('inCharge', 'name email')
      .populate('assistants', 'name email');
    
    res.json(updatedLab);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
};
