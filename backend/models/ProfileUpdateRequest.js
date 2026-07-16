const mongoose = require('mongoose');

const ProfileUpdateRequestSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  requestedFields: { type: Object, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  hrRemarks: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('ProfileUpdateRequest', ProfileUpdateRequestSchema);
