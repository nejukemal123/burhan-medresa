const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  date: { type: String, required: true },
  monthKey: { type: String, required: true },
  amharicDate: { type: String, default: '' },
  arabicDate: { type: String, default: '' },
  sessionTime: {
    type: String,
    default: 'ከሰኞ እስከ ጁሙዓ - ከዐስር ሰላት በኋላ',
  },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  ustaz: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: {
    type: String,
    enum: ['Present', 'Absent', 'Fikad'],
    required: true,
  },
  remark: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now },
});

attendanceSchema.index({ date: 1, student: 1 }, { unique: true });
attendanceSchema.index({ monthKey: 1, ustaz: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
