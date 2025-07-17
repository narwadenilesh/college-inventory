const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: String,
  labs: [String]
}, { timestamps: true });

module.exports = mongoose.model('Department', departmentSchema);
