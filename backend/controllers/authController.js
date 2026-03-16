import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const loginUser = async (req, res) => {
  try {
    const { email, password, department, userType } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check if department matches
    if (user.department !== department) {
      return res.status(400).json({ error: 'Department does not match records' });
    }

    // Map userType to corresponding roles in the database
    // This allows for different naming conventions between frontend and backend
    const roleMap = {
      'hod': ['hod'], // Only accept 'hod' role
      'lab-incharge': ['lab_incharge'], // Only accept 'lab_incharge' role
      'lab-assistant': ['lab_assistant'] // Only accept 'lab_assistant' role
    };

    // Check if the user's role matches any of the acceptable roles for the selected userType
    const allowedRoles = roleMap[userType] || [];
    if (!allowedRoles.includes(user.role)) {
      return res.status(400).json({ error: `You do not have the selected role (${userType}). Your role is ${user.role}.` });
    }
    
    // Create and return JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '1d' }
    );

    res.json({
      token,
      userType,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

// OPTIONAL: Endpoint to register user for testing
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create new user
    user = new User({
      name,
      email,
      password,
      role,
      department
    });

    await user.save();

    // Create and return JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '1d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get current user profile
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
};

// Reset password for a user (admin/hod only)
export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
      return res.status(400).json({ error: 'Email and new password are required.' });
    }

    // Only admin or HOD can reset passwords
    if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'hod')) {
      return res.status(403).json({ error: 'Permission denied.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password reset successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};