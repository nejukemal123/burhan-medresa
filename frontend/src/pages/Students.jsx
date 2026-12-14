import { useEffect, useMemo, useState } from 'react';
import { Pause, Phone, Play, Plus, StickyNote, Trash2, X } from 'lucide-react';
import { api, QIRAAT_LEVELS } from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDisplayDate, toISODate, WEEKDAYS_AM } from '../utils/dateFormatter';
import { cacheStudents } from '../utils/offlineSync';

const emptyForm = {
  fullName: '',
  fatherName: '',
  address: '',
  parentPhone1: '',
  parentPhone2: '',
  qiraatLevel: 'Jemari',
  startDate: toISODate(),
  currentQuranSpot: '',
  currentKitabLevel: '',
  murajaDays: [],
  ustazId: '',
};

export default function Students() {
  const { user } = useAuth();
  const canEdit = ['owner', 'admin', 'ustaz'].includes(user?.role);
  const canDelete = ['owner', 'admin'].includes(user?.role);
  const [students, setStudents] = useState([]);
  const [ustazs, setUstazs] = useState([]);
  const [filters, setFilters] = useState({ qiraatLevel: '', status: '' });
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const [staff, setStaff] = useState({ fullName: '', phone: '', password: '123456', assignedHalaqah: '' });

  const load = async () => {
    const qs = new URLSearchParams();
    if (filters.qiraatLevel) qs.set('qiraatLevel', filters.qiraatLevel);
    if (filters.status) qs.set('status', filters.status);
    const list = await api(`/api/students?${qs.toString()}`);
    setStudents(list);
    await cacheStudents(list);
    setUstazs(await api('/api/auth/ustazs'));
  };

  useEffect(() => {
    load().catch(() => {});
  }, [filters.qiraatLevel, filters.status]);

  const submit = async (e) => {
    e.preventDefault();
    await api('/api/students', {
      method: 'POST',
      body: JSON.stringify({
        ...form,
        parentPhones: [form.parentPhone1, form.parentPhone2],
      }),
    });
    setForm(emptyForm);
    setShowForm(false);
    await load();
  };

  const addNote = async () => {
    if (!selected || !note) return;
    const updated = await api(`/api/students/${selected._id}/progress`, {
      method: 'POST',
      body: JSON.stringify({ note }),
    });
    setNote('');
    setSelected(updated);
    await load();
  };

  const interrupt = async (action) => {
    const updated = await api(`/api/students/${selected._id}/interruption`, {
      method: 'POST',
      body: JSON.stringify({ action, reason }),
    });
    setReason('');
    setSelected(updated);
    await load();
  };

  const remove = async (id) => {
    if (!confirm('Remove this student?')) return;
    await api(`/api/students/${id}`, { method: 'DELETE' });
    setSelected(null);
    await load();
  };

  const toggleDay = (day) => {
    setForm((f) => ({
      ...f,
      murajaDays: f.murajaDays.includes(day)
        ? f.murajaDays.filter((d) => d !== day)
        : [...f.murajaDays, day],
    }));
  };

  const grouped = useMemo(() => {
    const map = {};
    QIRAAT_LEVELS.forEach((l) => {
      map[l] = students.filter((s) => s.qiraatLevel === l);
    });
    return map;
  }, [students]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">ተማሪዎች እና ቂራዓት</h2>
          <p className="text-sm text-emerald-700">Students carry forward each month with their registration date intact.</p>
        </div>
        {canEdit && (
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Add student
          </button>
        )}
      </div>

      {['owner', 'admin'].includes(user?.role) && (
        <form
          className="card grid gap-3 md:grid-cols-5"
          onSubmit={async (e) => {
            e.preventDefault();
            await api('/api/auth/register-ustaz', {
              method: 'POST',
              body: JSON.stringify(staff),
            });
            setStaff({ fullName: '', phone: '', password: '123456', assignedHalaqah: '' });
            await load();
          }}
        >
          <input placeholder="Ustaz name" value={staff.fullName} onChange={(e) => setStaff({ ...staff, fullName: e.target.value })} required />
          <input placeholder="Phone" value={staff.phone} onChange={(e) => setStaff({ ...staff, phone: e.target.value })} required />
          <input placeholder="Password" value={staff.password} onChange={(e) => setStaff({ ...staff, password: e.target.value })} />
          <input placeholder="Halaqah" value={staff.assignedHalaqah} onChange={(e) => setStaff({ ...staff, assignedHalaqah: e.target.value })} />
          <button className="btn-gold">Register ustaz</button>
        </form>
      )}

      <div className="card grid gap-3 sm:grid-cols-3">
        <select
          value={filters.qiraatLevel}
          onChange={(e) => setFilters((f) => ({ ...f, qiraatLevel: e.target.value }))}
        >
          <option value="">All Qira'at</option>
          {QIRAAT_LEVELS.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
          <option value="">All statuses</option>
          <option>Active</option>
          <option>Interrupted</option>
          <option>Completed</option>
        </select>
      </div>

      {QIRAAT_LEVELS.map((level) => (
        <section key={level} className="card">
          <h3 className="mb-3 font-bold text-emerald-900">
            {level} <span className="text-gold-600">({grouped[level].length})</span>
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            {grouped[level].map((s) => (
              <button
                key={s._id}
                className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3 text-left hover:border-gold-400"
                onClick={() => setSelected(s)}
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{s.fullName}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      s.status === 'Active'
                        ? 'bg-emerald-600 text-white'
                        : s.status === 'Interrupted'
                          ? 'bg-amber-500 text-emerald-950'
                          : 'bg-slate-500 text-white'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                <p className="text-xs text-emerald-700">
                  {s.studentId} · የጀመሩበት ቀን {formatDisplayDate(s.startDate)}
                </p>
                <p className="text-xs">የቁርዓን ቦታ: {s.currentQuranSpot || '—'}</p>
              </button>
            ))}
            {grouped[level].length === 0 && <p className="text-sm text-emerald-600">No students in this level.</p>}
          </div>
        </section>
      ))}

      {showForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-emerald-950/50 p-4">
          <form onSubmit={submit} className="card max-h-[90vh] w-full max-w-lg overflow-y-auto space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">አዲስ ተማሪ</h3>
              <button type="button" onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>
            <input placeholder="ሙሉ ስም" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
            <input placeholder="የአባት ስም" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} required />
            <input placeholder="አድራሻ" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            <input placeholder="የወላጅ ስልክ 1" value={form.parentPhone1} onChange={(e) => setForm({ ...form, parentPhone1: e.target.value })} required />
            <input placeholder="የወላጅ ስልክ 2" value={form.parentPhone2} onChange={(e) => setForm({ ...form, parentPhone2: e.target.value })} required />
            <select value={form.qiraatLevel} onChange={(e) => setForm({ ...form, qiraatLevel: e.target.value })}>
              {QIRAAT_LEVELS.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <label className="text-sm">
              የጀመሩበት ቀን
              <input type="date" className="mt-1" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            </label>
            <input placeholder="የቁርዓን ቦታ" value={form.currentQuranSpot} onChange={(e) => setForm({ ...form, currentQuranSpot: e.target.value })} />
            <input placeholder="እየቀሩ ያሉት የኪታብ ደረጃ" value={form.currentKitabLevel} onChange={(e) => setForm({ ...form, currentKitabLevel: e.target.value })} />
            {form.qiraatLevel === 'Hifz' && (
              <div>
                <p className="mb-1 text-sm font-medium">Muraja days</p>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS_AM.map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() => toggleDay(d)}
                      className={`rounded-full px-3 py-1 text-xs ${form.murajaDays.includes(d) ? 'bg-gold-500 text-emerald-950' : 'bg-emerald-50'}`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {user?.role !== 'ustaz' && (
              <select value={form.ustazId} onChange={(e) => setForm({ ...form, ustazId: e.target.value })}>
                <option value="">Assign ustaz</option>
                {ustazs.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName}
                  </option>
                ))}
              </select>
            )}
            <button className="btn-primary w-full">Save student</button>
          </form>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-emerald-950/50 p-4">
          <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto space-y-4 p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold">{selected.fullName}</h3>
                <p className="text-sm text-emerald-700">
                  {selected.studentId} · {selected.qiraatLevel} · {selected.status}
                </p>
              </div>
              <button onClick={() => setSelected(null)}>
                <X />
              </button>
            </div>
            <p>አባት: {selected.fatherName}</p>
            <p>አድራሻ: {selected.address || '—'}</p>
            <p>የጀመሩበት ቀን: {formatDisplayDate(selected.startDate)}</p>
            <p>የቁርዓን ቦታ: {selected.currentQuranSpot || '—'}</p>
            <p>የኪታብ ደረጃ: {selected.currentKitabLevel || '—'}</p>
            {selected.qiraatLevel === 'Hifz' && (
              <p>Muraja: {(selected.murajaDays || []).join(', ') || '—'}</p>
            )}
            <div className="flex flex-wrap gap-2">
              {(selected.parentPhones || []).map((p) => (
                <a key={p} href={`tel:${p}`} className="btn-gold">
                  <Phone size={14} /> {p}
                </a>
              ))}
            </div>

            <div className="rounded-xl bg-emerald-50 p-3">
              <p className="mb-2 text-sm font-semibold">Progress notes</p>
              {(selected.progressNotes || []).map((n) => (
                <p key={n._id} className="mb-1 text-sm">
                  <span className="text-gold-700">{formatDisplayDate(n.date)}</span> — {n.note} ({n.ustazName})
                </p>
              ))}
              <div className="mt-2 flex gap-2">
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="New note" />
                <button className="btn-primary" type="button" onClick={addNote}>
                  <StickyNote size={16} />
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-gold-50 p-3">
              <p className="mb-2 text-sm font-semibold">Interruption / resume</p>
              {(selected.interruptionHistory || []).map((h) => (
                <p key={h._id} className="text-sm">
                  Stopped {formatDisplayDate(h.stoppedDate)} at {h.stoppedAtLevel}
                  {h.resumedDate ? ` · Resumed ${formatDisplayDate(h.resumedDate)}` : ' · still interrupted'}
                </p>
              ))}
              <input className="mt-2" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason" />
              <div className="mt-2 flex gap-2">
                {selected.status !== 'Interrupted' ? (
                  <button className="btn-ghost" type="button" onClick={() => interrupt('stop')}>
                    <Pause size={16} /> Stop
                  </button>
                ) : (
                  <button className="btn-primary" type="button" onClick={() => interrupt('resume')}>
                    <Play size={16} /> Resume at previous level
                  </button>
                )}
                {canDelete && (
                  <button className="btn-ghost text-rose-700" type="button" onClick={() => remove(selected._id)}>
                    <Trash2 size={16} /> Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
