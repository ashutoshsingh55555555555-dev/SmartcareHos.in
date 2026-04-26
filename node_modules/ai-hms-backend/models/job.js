const mongoose = require('mongoose');
const JobSchema = new mongoose.Schema({
  title: String,
  description: String,
  hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  location: String,
  postedAt: { type: Date, default: Date.now },
  applyCount: { type: Number, default: 0 }
});
module.exports = mongoose.model('Job', JobSchema);
