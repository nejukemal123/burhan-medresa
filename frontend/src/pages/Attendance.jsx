import { useEffect, useMemo, useState } from 'react';
import { Save, Users } from 'lucide-react';
import { api } from '../api';
import DateHeader from '../components/DateHeader';
import { useAuth } from '../context/AuthContext';
import { formatDateBundle, SESSION_TIME, toISODate } from '../utils/dateFormatter';
import {
  cacheStudents,
  flushPendingAttendance,
  getCachedStudents,
  getLocalAttendanceForDate,
  saveLocalAttendance,
} from '../utils/offlineSync';

const STATUSES = [
  { key: 'Present', am: 'ተገኝቷል', color: 'bg-emerald-600 text-white' },
  { key: 'Absent', am: 'ቀርቷል', color: 'bg-rose-600 text-white' },
  { key: 'Fikad', am: 'ፈቃድ', color: 'bg-amber-500 text-emerald-950' },
];

export default function Attendance() {
  const { user } = useAuth();
  const [date, setDate] = useState(toISODate());
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [remarks, setRemarks] = useState({});
  const [summary, setSummary] = useState(null);
  const [message, setMessage] = useState('');

  const bundle = useMemo(() => formatDateBundle(date), [date]);
  const roster = useMemo(
    () => students.filter((s) => s.status === 'Active' || marks[s._id]),
    [students, marks]
  );

  const load = async () => {
    try {
      const list = await api('/api/students?status=Active');
      setStudents(list);
      await cacheStudents(list);
      const existing = await api(`/api/attendance?date=${date}`);
      const next = {};
      const nextRemarks = {};
      existing.forEach((row) => {
        const id = row.student?._id || row.student;
        next[id] = row.status;
        nextRemarks[id] = row.remark || '';
      });
      const local = await getLocalAttendanceForDate(date);
      local.forEach((row) => {
        next[row.student] = row.status;
        nextRemarks[row.student] = row.remark || '';
      });
      setMarks(next);
      setRemarks(nextRemarks);
      setSummary(await api('/api/attendance/summary'));
    } catch {
      const cached = await getCachedStudents();
      setStudents(cached.filter((s) => s.status === 'Active'));
      const local = await getLocalAttendanceForDate(date);
      const next = {};
      const nextRemarks = {};
      local.forEach((row) => {
        next[row.student] = row.status;
        nextRemarks[row.student] = row.remark || '';
      });
      setMarks(next);
      setRemarks(nextRemarks);
    }
  };

  useEffect(() => {
    load();
  }, [date]);

  const mark = (id, status) => {
    setMarks((m) => ({ ...m, [id]: status }));
  };

  const saveAll = async () => {
    const records = roster
      .filter((s) => marks[s._id])
      .map((s) => ({
        date: bundle.iso,
        monthKey: bundle.monthKey,
        amharicDate: bundle.amharicDate,
        arabicDate: bundle.arabicDate,
        sessionTime: SESSION_TIME,
        student: s._id,
        ustaz: user.id,
        status: marks[s._id],
        remark: remarks[s._id] || '',
      }));
    for (const rec of records) {
      await saveLocalAttendance(rec);
    }
    const result = await flushPendingAttendance();
    setMessage(
      result?.error || !navigator.onLine
        ? 'Offline - በስልኩ ተቀምጧል. When online it will sync.'
        : 'Online / Synced - ወደ Database ተልኳል'
    );
    if (navigator.onLine) {
      try {
        setSummary(await api('/api/attendance/summary'));
      } catch {
        /* ignore */
      }
    }
  };

  return (
    <div className="space-y-5">
      <DateHeader date={date} />
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          { label: 'ንቁ ተማሪዎች', value: summary?.activeStudents ?? roster.length },
          { label: 'የቆሙ', value: summary?.interruptedStudents ?? '—' },
          { label: 'ተገኝቷል', value: Object.values(marks).filter((s) => s === 'Present').length },
          { label: 'ቀርቷል / ፈቃድ', value: Object.values(marks).filter((s) => s !== 'Present' && s).length },
        ].map((c) => (
          <div key={c.label} className="card text-center">
            <p className="text-xs text-emerald-700">{c.label}</p>
            <p className="text-2xl font-bold text-emerald-950">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="card flex flex-wrap items-end gap-3">
        <label className="text-sm font-medium">
          ቀን / Date
          <input type="date" className="mt-1" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <p className="text-sm text-emerald-800">
          Monthly roster continues automatically for <b>{bundle.monthKey}</b> — names are not re-typed.
        </p>
        <button className="btn-gold ml-auto" onClick={saveAll}>
          <Save size={16} /> Save / Sync
        </button>
      </div>
      {message && <p className="text-sm font-medium text-emerald-800">{message}</p>}

      <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-card">
        <div className="flex items-center gap-2 bg-emerald-900 px-4 py-3 text-white">
          <Users size={18} className="text-gold-400" />
          <span className="font-semibold">የቀን መገኘት ዝርዝር</span>
        </div>
        <div className="divide-y divide-emerald-50">
          {roster.length === 0 && (
            <p className="p-6 text-center text-sm text-emerald-700">No active students yet.</p>
          )}
          {roster.map((s) => (
            <div key={s._id} className="grid gap-3 px-4 py-3 md:grid-cols-[1fr_auto_180px] md:items-center">
              <div>
                <p className="font-semibold text-emerald-950">{s.fullName}</p>
                <p className="text-xs text-emerald-700">
                  {s.studentId} · {s.qiraatLevel} · {s.currentQuranSpot || 'ቦታ አልተመዘገበም'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {STATUSES.map((st) => (
                  <button
                    key={st.key}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      marks[s._id] === st.key ? st.color : 'bg-emerald-50 text-emerald-800'
                    }`}
                    onClick={() => mark(s._id, st.key)}
                  >
                    {st.am}
                  </button>
                ))}
              </div>
              <input
                placeholder="ማስታወሻ"
                value={remarks[s._id] || ''}
                onChange={(e) => setRemarks((r) => ({ ...r, [s._id]: e.target.value }))}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
