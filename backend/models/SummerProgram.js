const mongoose = require('mongoose');

const enrolledSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    enrolledDate: { type: Date, default: Date.now },
    notes: { type: String, default: '' },
  },
  { _id: true }
);

const summerProgramSchema = new mongoose.Schema({
  academicYear: { type: String, required: true, trim: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  kitabsCovered: { type: [String], default: [] },
  ustazInCharge: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  enrolledStudents: { type: [enrolledSchema], default: [] },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('SummerProgram', summerProgramSchema);
