const express = require('express');
const Student = require('../models/Student');
const { auth, allowRoles } = require('../middleware/auth');

const router = express.Router();

const nextStudentId = async () => {
  const last = await Student.findOne().sort({ createdAt: -1 }).select('studentId');
  const n = last && last.studentId
    ? parseInt(String(last.studentId).replace(/\D/g, ''), 10) || 0
    : 0;
  return `BM-${String(n + 1).padStart(4, '0')}`;
};

router.get('/', auth, async (req, res) => {
  try {
    const { qiraatLevel, ustazId, status } = req.query;
    const filter = {};
    if (qiraatLevel) filter.qiraatLevel = qiraatLevel;
    if (ustazId) filter.ustazId = ustazId;
    if (status) filter.status = status;
    if (req.user.role === 'ustaz') {
      filter.ustazId = req.user._id;
    }
    const students = await Student.find(filter)
      .populate('ustazId', 'fullName phone assignedHalaqah role')
      .sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, allowRoles('owner', 'admin', 'ustaz'), async (req, res) => {
  try {
    const {
      fullName,
      fatherName,
      address,
      parentPhones,
      qiraatLevel,
      startDate,
      currentQuranSpot,
      currentKitabLevel,
      murajaDays,
      ustazId,
    } = req.body;

    if (!fullName || !fatherName || !qiraatLevel || !startDate) {
      return res.status(400).json({ message: 'Missing required student fields' });
    }
    if (!Array.isArray(parentPhones) || parentPhones.filter(Boolean).length < 2) {
      return res.status(400).json({ message: 'At least two parent phone numbers are required' });
    }

    const student = await Student.create({
      studentId: await nextStudentId(),
      fullName,
      fatherName,
      address: address || '',
      parentPhones: parentPhones.filter(Boolean),
      qiraatLevel,
      startDate,
      currentQuranSpot: currentQuranSpot || '',
      currentKitabLevel: currentKitabLevel || '',
      murajaDays: murajaDays || [],
      ustazId: req.user.role === 'ustaz' ? req.user._id : ustazId || req.user._id,
      status: 'Active',
    });

    const populated = await student.populate('ustazId', 'fullName phone assignedHalaqah role');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, allowRoles('owner', 'admin', 'ustaz'), async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    if (req.user.role === 'ustaz' && String(student.ustazId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not your assigned student' });
    }

    const allowed = [
      'fullName',
      'fatherName',
      'address',
      'parentPhones',
      'qiraatLevel',
      'startDate',
      'currentQuranSpot',
      'currentKitabLevel',
      'murajaDays',
      'ustazId',
      'status',
    ];
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) {
        if (key === 'ustazId' && req.user.role === 'ustaz') return;
        student[key] = req.body[key];
      }
    });
    await student.save();
    const populated = await student.populate('ustazId', 'fullName phone assignedHalaqah role');
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/progress', auth, async (req, res) => {
  try {
    const { note } = req.body;
    if (!note) return res.status(400).json({ message: 'Note is required' });
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    student.progressNotes.push({
      date: new Date(),
      note,
      ustazName: req.user.fullName,
    });
    await student.save();
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/interruption', auth, allowRoles('owner', 'admin', 'ustaz'), async (req, res) => {
  try {
    const { action, reason } = req.body;
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    if (action === 'stop') {
      student.status = 'Interrupted';
      student.interruptionHistory.push({
        stoppedDate: new Date(),
        stoppedAtLevel: student.qiraatLevel,
        resumedDate: null,
        reason: reason || '',
      });
    } else if (action === 'resume') {
      student.status = 'Active';
      const open = [...student.interruptionHistory].reverse().find((h) => !h.resumedDate);
      if (open) {
        open.resumedDate = new Date();
        if (open.stoppedAtLevel) {
          student.qiraatLevel = open.stoppedAtLevel;
        }
      } else {
        student.interruptionHistory.push({
          stoppedDate: student.startDate || new Date(),
          stoppedAtLevel: student.qiraatLevel,
          resumedDate: new Date(),
          reason: reason || 'Resumed',
        });
      }
    } else {
      return res.status(400).json({ message: 'action must be stop or resume' });
    }

    await student.save();
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, allowRoles('owner', 'admin'), async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student removed', id: student._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
