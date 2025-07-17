// models/Lab.js
const mongoose = require('mongoose');

const labSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    required: true,
    trim: true
  },
  labnumber: {
    type: String,
    required: true,
    unique: true
  },
  capacity: {
    type: Number,
    default: 0
  },
  inCharge: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assistants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Lab = mongoose.model('Lab', labSchema);

module.exports = Lab;