const express = require('express');
const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/sync', auth, async (req, res) => {
  try {
    const records = Array.isArray(req.body.records) ? req.body.records : [];
    if (!records.length) {
      return res.json({ upserted: 0, modified: 0, synced: 0 });
    }

    const ops = records
      .filter((r) => r.date && r.student && r.status)
      .map((r) => ({
        updateOne: {
          filter: {
            date: r.date,
            student: new mongoose.Types.ObjectId(r.student),
          },
          update: {
            $set: {
              date: r.date,
              monthKey: r.monthKey || String(r.date).slice(0, 7),
              amharicDate: r.amharicDate || '',
              arabicDate: r.arabicDate || '',
              sessionTime: r.sessionTime || 'ከሰኞ እስከ ጁሙዓ - ከዐስር ሰላት በኋላ',
              student: r.student,
              ustaz: r.ustaz || req.user._id,
              status: r.status,
              remark: r.remark || '',
              updatedAt: new Date(),
            },
          },
          upsert: true,
        },
      }));

    if (!ops.length) {
      return res.json({ upserted: 0, modified: 0, synced: 0 });
    }

    const result = await Attendance.bulkWrite(ops, { ordered: false });
    res.json({
      upserted: result.upsertedCount || 0,
      modified: result.modifiedCount || 0,
      synced: records.length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const { date, monthKey, ustazId } = req.query;
    const filter = {};
    if (date) filter.date = date;
    if (monthKey) filter.monthKey = monthKey;
    if (ustazId) filter.ustaz = ustazId;
    if (req.user.role === 'ustaz') filter.ustaz = req.user._id;

    const rows = await Attendance.find(filter)
      .populate('student', 'studentId fullName fatherName qiraatLevel status')
      .populate('ustaz', 'fullName phone')
      .sort({ date: -1, updatedAt: -1 });
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/summary', auth, async (req, res) => {
  try {
    const today = new Date();
    const iso = today.toISOString().slice(0, 10);
    const studentFilter = req.user.role === 'ustaz' ? { ustazId: req.user._id } : {};

    const [activeStudents, interruptedStudents, todayRows] = await Promise.all([
      Student.countDocuments({ ...studentFilter, status: 'Active' }),
      Student.countDocuments({ ...studentFilter, status: 'Interrupted' }),
      Attendance.find({
        date: iso,
        ...(req.user.role === 'ustaz' ? { ustaz: req.user._id } : {}),
      }),
    ]);

    const present = todayRows.filter((r) => r.status === 'Present').length;
    const absent = todayRows.filter((r) => r.status === 'Absent').length;
    const fikad = todayRows.filter((r) => r.status === 'Fikad').length;

    res.json({
      date: iso,
      activeStudents,
      interruptedStudents,
      today: { present, absent, fikad, marked: todayRows.length },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
