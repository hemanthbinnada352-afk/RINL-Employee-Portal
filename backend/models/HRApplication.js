const mongoose = require('mongoose');

const HRApplicationSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  type: { type: String, required: true },
  description: { type: String },
  document: { type: String },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  hrRemarks: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('HRApplication', HRApplicationSchema);
