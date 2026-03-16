import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  name: String,
  labs: [String]
}, { timestamps: true });

export default mongoose.model('Department', departmentSchema);
