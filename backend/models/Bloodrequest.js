const mongoose = require('mongoose');
const BloodRequestSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  bloodGroup: String,
  units: Number,
  status: { type: String, enum: ['open','matched','completed','cancelled'], default: 'open' },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('BloodRequest', BloodRequestSchema);
