const mongoose = require('mongoose');

const interruptionSchema = new mongoose.Schema(
  {
    stoppedDate: { type: Date, required: true },
    stoppedAtLevel: { type: String, default: '' },
    resumedDate: { type: Date, default: null },
    reason: { type: String, default: '' },
  },
  { _id: true }
);

const progressNoteSchema = new mongoose.Schema(
  {
    date: { type: Date, default: Date.now },
    note: { type: String, required: true, trim: true },
    ustazName: { type: String, default: '' },
  },
  { _id: true }
);

const studentSchema = new mongoose.Schema({
  studentId: { type: String, required: true, unique: true, trim: true },
  fullName: { type: String, required: true, trim: true },
  fatherName: { type: String, required: true, trim: true },
  address: { type: String, default: '', trim: true },
  parentPhones: {
    type: [String],
    validate: {
      validator: (v) => Array.isArray(v) && v.filter(Boolean).length >= 2,
      message: 'At least two parent phone numbers are required',
    },
  },
  qiraatLevel: {
    type: String,
    enum: ['Jemari', 'Qaida', 'Nezer', 'Hifz', 'Tejwid', 'Muraja'],
    required: true,
  },
  startDate: { type: Date, required: true },
  currentQuranSpot: { type: String, default: '', trim: true },
  currentKitabLevel: { type: String, default: '', trim: true },
  murajaDays: { type: [String], default: [] },
  ustazId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: {
    type: String,
    enum: ['Active', 'Interrupted', 'Completed'],
    default: 'Active',
  },
  interruptionHistory: { type: [interruptionSchema], default: [] },
  progressNotes: { type: [progressNoteSchema], default: [] },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Student', studentSchema);
