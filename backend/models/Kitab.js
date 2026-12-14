const mongoose = require('mongoose');

const recipientSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    receivedDate: { type: Date, default: Date.now },
  },
  { _id: true }
);

const kitabSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  qiraatLevel: {
    type: String,
    enum: ['Jemari', 'Qaida', 'Nezer', 'Hifz', 'Tejwid', 'Muraja', 'All'],
    default: 'All',
  },
  isCurrentlyTaught: { type: Boolean, default: true },
  pdfUrl: { type: String, default: '' },
  uploadedAt: { type: Date, default: Date.now },
  recipients: { type: [recipientSchema], default: [] },
});

module.exports = mongoose.model('Kitab', kitabSchema);
