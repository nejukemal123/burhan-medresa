const mongoose = require('mongoose');

const examResultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    score: { type: Number, default: 0 },
    grade: { type: String, default: '' },
    ustazRemark: { type: String, default: '' },
    recordedDate: { type: Date, default: Date.now },
  },
  { _id: true }
);

const examSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  qiraatLevel: {
    type: String,
    enum: ['Jemari', 'Qaida', 'Nezer', 'Hifz', 'Tejwid', 'Muraja', 'All'],
    default: 'All',
  },
  examDate: { type: Date, required: true },
  examTime: { type: String, default: '' },
  results: { type: [examResultSchema], default: [] },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Exam', examSchema);
