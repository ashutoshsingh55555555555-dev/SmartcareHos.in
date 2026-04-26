const mongoose = require('mongoose');
const HospitalSchema = new mongoose.Schema({
  name: String,
  address: String,
  phone: String,
  email: String,
  approved: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Hospital', HospitalSchema);
