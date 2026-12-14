import { useEffect, useState } from 'react';
import { api } from '../api';
import { formatDisplayDate, toISODate } from '../utils/dateFormatter';

export default function Summer() {
  const [programs, setPrograms] = useState([]);
  const [students, setStudents] = useState([]);
  const [ustazs, setUstazs] = useState([]);
  const [form, setForm] = useState({
    academicYear: '',
    startDate: toISODate(),
    endDate: toISODate(),
    kitabsCovered: '',
    ustazInCharge: '',
    student: '',
  });

  const load = async () => {
    setPrograms(await api('/api/programs/summer'));
    setStudents(await api('/api/students'));
    setUstazs(await api('/api/auth/ustazs'));
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api('/api/programs/summer', {
      method: 'POST',
      body: JSON.stringify({
        academicYear: form.academicYear,
        startDate: form.startDate,
        endDate: form.endDate,
        kitabsCovered: form.kitabsCovered.split(',').map((s) => s.trim()).filter(Boolean),
        ustazInCharge: form.ustazInCharge || undefined,
        enrolledStudents: form.student
          ? [{ student: form.student, enrolledDate: toISODate(), notes: '' }]
          : [],
      }),
    });
    setForm({ ...form, academicYear: '', kitabsCovered: '' });
    await load();
  };

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold">የበጋ የኪታብ ፕሮግራም</h2>
      <form onSubmit={submit} className="card grid gap-3 md:grid-cols-2">
        <input placeholder="Academic year" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} required />
        <select value={form.ustazInCharge} onChange={(e) => setForm({ ...form, ustazInCharge: e.target.value })}>
          <option value="">Ustaz in charge</option>
          {ustazs.map((u) => (
            <option key={u.id} value={u.id}>
              {u.fullName}
            </option>
          ))}
        </select>
        <label className="text-sm">
          Start date
          <input type="date" className="mt-1" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
        </label>
        <label className="text-sm">
          End date
          <input type="date" className="mt-1" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
        </label>
        <input
          className="md:col-span-2"
          placeholder="Kitabs covered (comma separated)"
          value={form.kitabsCovered}
          onChange={(e) => setForm({ ...form, kitabsCovered: e.target.value })}
        />
        <select value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })}>
          <option value="">Enroll a student (optional)</option>
          {students.map((s) => (
            <option key={s._id} value={s._id}>
              {s.fullName}
            </option>
          ))}
        </select>
        <button className="btn-primary">Create program</button>
      </form>

      {programs.map((p) => (
        <article key={p._id} className="card">
          <h3 className="font-bold">{p.academicYear}</h3>
          <p className="text-sm text-emerald-700">
            {formatDisplayDate(p.startDate)} → {formatDisplayDate(p.endDate)}
          </p>
          <p className="text-sm">Ustaz: {p.ustazInCharge?.fullName || '—'}</p>
          <p className="text-sm">Kitabs: {(p.kitabsCovered || []).join(', ') || '—'}</p>
          <ul className="mt-2 text-sm">
            {(p.enrolledStudents || []).map((e) => (
              <li key={e._id}>
                {e.student?.fullName} · enrolled {formatDisplayDate(e.enrolledDate)}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
