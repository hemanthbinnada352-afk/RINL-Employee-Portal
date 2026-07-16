const mongoose = require('mongoose');

const RelativeSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  relationType: { type: String, required: true },
  name: { type: String, required: true },
  age: { type: Number, required: true },
  proofDocument: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Relative', RelativeSchema);
