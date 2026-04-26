const mongoose = require('mongoose');
const DoctorSchema = new mongoose.Schema({
  name: String,
  specialization: String,
  fee: Number,
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  availability: [{ day: String, from: String, to: String }],
  rating: { type: Number, default: 0 }
});
module.exports = mongoose.model('Doctor', DoctorSchema);
