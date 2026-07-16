const mongoose = require('mongoose');

const EmployeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  department: { type: String, required: true },
  designation: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['employee', 'hr', 'hradmin'], default: 'employee' },
  phone: { type: String },
  address: { type: String },
  profilePicture: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Employee', EmployeeSchema);
