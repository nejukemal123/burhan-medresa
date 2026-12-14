import { useEffect, useState } from 'react';
import { api, QIRAAT_LEVELS } from '../api';
import { formatDisplayDate, toISODate } from '../utils/dateFormatter';

export default function Exams() {
  const [exams, setExams] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ title: '', qiraatLevel: 'All', examDate: toISODate(), examTime: '16:00' });
  const [result, setResult] = useState({ examId: '', student: '', score: '', grade: '', ustazRemark: '' });

  const load = async () => {
    setExams(await api('/api/programs/exams'));
    setStudents(await api('/api/students'));
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api('/api/programs/exams', { method: 'POST', body: JSON.stringify(form) });
    setForm({ ...form, title: '' });
    await load();
  };

  const addResult = async (e) => {
    e.preventDefault();
    await api(`/api/programs/exams/${result.examId}/results`, {
      method: 'POST',
      body: JSON.stringify(result),
    });
    await load();
  };

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold">ፈተናዎች · Exams</h2>
      <form onSubmit={submit} className="card grid gap-3 md:grid-cols-4">
        <input placeholder="Exam title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <select value={form.qiraatLevel} onChange={(e) => setForm({ ...form, qiraatLevel: e.target.value })}>
          {['All', ...QIRAAT_LEVELS].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <input type="date" value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} />
        <input type="time" value={form.examTime} onChange={(e) => setForm({ ...form, examTime: e.target.value })} />
        <button className="btn-primary md:col-span-4">Schedule exam</button>
      </form>

      <form onSubmit={addResult} className="card grid gap-3 md:grid-cols-5">
        <select value={result.examId} onChange={(e) => setResult({ ...result, examId: e.target.value })} required>
          <option value="">Exam</option>
          {exams.map((x) => (
            <option key={x._id} value={x._id}>
              {x.title}
            </option>
          ))}
        </select>
        <select value={result.student} onChange={(e) => setResult({ ...result, student: e.target.value })} required>
          <option value="">Student</option>
          {students.map((s) => (
            <option key={s._id} value={s._id}>
              {s.fullName}
            </option>
          ))}
        </select>
        <input placeholder="Score" value={result.score} onChange={(e) => setResult({ ...result, score: e.target.value })} />
        <input placeholder="Grade" value={result.grade} onChange={(e) => setResult({ ...result, grade: e.target.value })} />
        <button className="btn-gold">Record result</button>
        <input
          className="md:col-span-5"
          placeholder="Ustaz remark"
          value={result.ustazRemark}
          onChange={(e) => setResult({ ...result, ustazRemark: e.target.value })}
        />
      </form>

      {exams.map((x) => (
        <article key={x._id} className="card">
          <h3 className="font-bold">{x.title}</h3>
          <p className="text-sm text-emerald-700">
            {x.qiraatLevel} · Exam {formatDisplayDate(x.examDate)} · {x.examTime}
          </p>
          <ul className="mt-2 space-y-1 text-sm">
            {(x.results || []).map((r) => (
              <li key={r._id}>
                {r.student?.fullName}: {r.score} / {r.grade} — {r.ustazRemark} ({formatDisplayDate(r.recordedDate)})
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
