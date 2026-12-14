const mongoose = require('mongoose');

const shuraSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  audience: {
    type: String,
    enum: ['Ustaz_Only', 'With_Students'],
    required: true,
  },
  frequency: { type: String, default: 'Weekly' },
  shuraDate: { type: Date, required: true },
  dayOfWeek: { type: String, default: '' },
  time: { type: String, default: '' },
  agenda: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Shura', shuraSchema);
