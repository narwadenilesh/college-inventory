const express = require('express');
const router = express.Router();
const { loginUser, registerUser, resetPassword } = require('../controllers/authController');
const auth = require('../middleware/auth');
const User = require('../models/User');

router.post('/login', loginUser);
router.post('/register', registerUser); // Optional: for testing or admin use
router.post('/reset-password', auth, resetPassword);
// Get current user profile

router.get('/me', auth, async (req, res) => {
    try {
      const user = await User.findById(req.user.userId).select('-password');
      res.json(user);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server error');
    }
});

module.exports = router;
