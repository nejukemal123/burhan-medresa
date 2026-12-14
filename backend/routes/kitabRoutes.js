const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const Kitab = require('../models/Kitab');
const { auth, allowRoles } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^\w.\-()\s\u1200-\u137F]/g, '_');
    cb(null, `${Date.now()}-${safe}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
  limits: { fileSize: 25 * 1024 * 1024 },
});

router.get('/', auth, async (_req, res) => {
  try {
    const kitabs = await Kitab.find()
      .populate('recipients.student', 'studentId fullName qiraatLevel')
      .sort({ uploadedAt: -1 });
    res.json(kitabs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/upload', auth, allowRoles('owner', 'admin', 'ustaz'), upload.single('pdf'), async (req, res) => {
  try {
    const { title, qiraatLevel, isCurrentlyTaught } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    const pdfUrl = req.file ? `/uploads/${req.file.filename}` : '';
    const kitab = await Kitab.create({
      title,
      qiraatLevel: qiraatLevel || 'All',
      isCurrentlyTaught: isCurrentlyTaught === 'false' ? false : true,
      pdfUrl,
      uploadedAt: new Date(),
    });
    res.status(201).json(kitab);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/recipient', auth, async (req, res) => {
  try {
    const { student, receivedDate } = req.body;
    if (!student) return res.status(400).json({ message: 'student is required' });
    const kitab = await Kitab.findById(req.params.id);
    if (!kitab) return res.status(404).json({ message: 'Kitab not found' });
    kitab.recipients.push({
      student,
      receivedDate: receivedDate ? new Date(receivedDate) : new Date(),
    });
    await kitab.save();
    const populated = await kitab.populate('recipients.student', 'studentId fullName qiraatLevel');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
