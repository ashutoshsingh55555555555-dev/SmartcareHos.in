const mongoose = require('mongoose');
const AppointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  date: Date,
  timeSlot: String,
  type: { type: String, enum: ['regular','emergency'], default: 'regular' },
  status: { type: String, enum: ['pending','confirmed','completed','cancelled'], default: 'pending' },
  fee: Number,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Appointment', AppointmentSchema);
