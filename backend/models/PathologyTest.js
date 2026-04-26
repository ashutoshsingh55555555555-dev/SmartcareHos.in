const mongoose = require('mongoose');
const PathologyTestSchema = new mongoose.Schema({
  name: String,
  packageCode: String,
  price: Number,
  lab: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' }, // or Lab model
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('PathologyTest', PathologyTestSchema);
