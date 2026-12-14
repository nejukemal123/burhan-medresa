const express = require('express');
const SummerProgram = require('../models/SummerProgram');
const Exam = require('../models/Exam');
const Shura = require('../models/Shura');
const { auth, allowRoles } = require('../middleware/auth');

const router = express.Router();

router.get('/summer', auth, async (_req, res) => {
  try {
    const programs = await SummerProgram.find()
      .populate('ustazInCharge', 'fullName phone')
      .populate('enrolledStudents.student', 'studentId fullName qiraatLevel')
      .sort({ startDate: -1 });
    res.json(programs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/summer', auth, allowRoles('owner', 'admin', 'ustaz'), async (req, res) => {
  try {
    const { academicYear, startDate, endDate, kitabsCovered, ustazInCharge, enrolledStudents } = req.body;
    if (!academicYear || !startDate || !endDate) {
      return res.status(400).json({ message: 'academicYear, startDate and endDate are required' });
    }
    const program = await SummerProgram.create({
      academicYear,
      startDate,
      endDate,
      kitabsCovered: kitabsCovered || [],
      ustazInCharge: ustazInCharge || req.user._id,
      enrolledStudents: (enrolledStudents || []).map((e) => ({
        student: e.student,
        enrolledDate: e.enrolledDate || new Date(),
        notes: e.notes || '',
      })),
    });
    const populated = await SummerProgram.findById(program._id)
      .populate('ustazInCharge', 'fullName phone')
      .populate('enrolledStudents.student', 'studentId fullName qiraatLevel');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/exams', auth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.qiraatLevel) filter.qiraatLevel = req.query.qiraatLevel;
    const exams = await Exam.find(filter)
      .populate('results.student', 'studentId fullName qiraatLevel')
      .sort({ examDate: -1 });
    res.json(exams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/exams', auth, allowRoles('owner', 'admin', 'ustaz'), async (req, res) => {
  try {
    const { title, qiraatLevel, examDate, examTime } = req.body;
    if (!title || !examDate) {
      return res.status(400).json({ message: 'title and examDate are required' });
    }
    const exam = await Exam.create({
      title,
      qiraatLevel: qiraatLevel || 'All',
      examDate,
      examTime: examTime || '',
    });
    res.status(201).json(exam);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/exams/:id/results', auth, async (req, res) => {
  try {
    const { student, score, grade, ustazRemark } = req.body;
    if (!student) return res.status(400).json({ message: 'student is required' });
    const exam = await Exam.findById(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    exam.results.push({
      student,
      score: Number(score) || 0,
      grade: grade || '',
      ustazRemark: ustazRemark || '',
      recordedDate: new Date(),
    });
    await exam.save();
    const populated = await exam.populate('results.student', 'studentId fullName qiraatLevel');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/shura', auth, async (_req, res) => {
  try {
    const items = await Shura.find()
      .populate('createdBy', 'fullName role')
      .sort({ shuraDate: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/shura', auth, allowRoles('owner', 'admin', 'ustaz'), async (req, res) => {
  try {
    const { title, audience, frequency, shuraDate, dayOfWeek, time, agenda } = req.body;
    if (!title || !audience || !shuraDate) {
      return res.status(400).json({ message: 'title, audience and shuraDate are required' });
    }
    const item = await Shura.create({
      title,
      audience,
      frequency: frequency || 'Weekly',
      shuraDate,
      dayOfWeek: dayOfWeek || '',
      time: time || '',
      agenda: agenda || '',
      createdBy: req.user._id,
      updatedAt: new Date(),
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/shura/:id', auth, allowRoles('owner', 'admin', 'ustaz'), async (req, res) => {
  try {
    const item = await Shura.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Shura not found' });
    const fields = ['title', 'audience', 'frequency', 'shuraDate', 'dayOfWeek', 'time', 'agenda'];
    fields.forEach((key) => {
      if (req.body[key] !== undefined) item[key] = req.body[key];
    });
    item.updatedAt = new Date();
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
