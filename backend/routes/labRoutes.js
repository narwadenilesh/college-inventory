const express = require('express');
const router = express.Router();
const Lab = require('../models/Lab');
const auth = require('../middleware/auth');

// Get all labs
router.get('/', async (req, res) => {
  try {
    const labs = await Lab.find()
      .populate('inCharge', 'name email')
      .populate('assistants', 'name email');
    res.json(labs);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Get lab by ID
router.get('/:id', async (req, res) => {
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
    
    res.status(500).send('Server error');
  }
});

// Create a new lab
router.post('/', auth, async (req, res) => {
  try {
    // Check if user has admin rights
    if (req.user.role !== 'admin' && req.user.role !== 'hod') {
      return res.status(403).json({ message: 'Permission denied' });
    }
    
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
    res.status(201).json(lab);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// Update a lab
router.put('/:id', auth, async (req, res) => {
  try {
    // Check if user has admin rights
    if (req.user.role !== 'admin' && req.user.role !== 'hod') {
      return res.status(403).json({ message: 'Permission denied' });
    }
    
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
    
    res.status(500).send('Server error');
  }
});

// Delete a lab
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if user has admin rights
    if (req.user.role !== 'admin' && req.user.role !== 'hod') {
      return res.status(403).json({ message: 'Permission denied' });
    }
    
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
    
    res.status(500).send('Server error');
  }
});

// Add assistant to lab
router.post('/:id/assistants', auth, async (req, res) => {
  try {
    // Check if user has permissions
    if (req.user.role !== 'admin' && req.user.role !== 'hod' && req.user.role !== 'lab_incharge') {
      return res.status(403).json({ message: 'Permission denied' });
    }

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
    res.status(500).send('Server error');
  }
});

// Remove assistant from lab
router.delete('/:id/assistants/:assistantId', auth, async (req, res) => {
  try {
    // Check if user has permissions
    if (req.user.role !== 'admin' && req.user.role !== 'hod' && req.user.role !== 'lab_incharge') {
      return res.status(403).json({ message: 'Permission denied' });
    }
    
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
    res.status(500).send('Server error');
  }
});

module.exports = router;