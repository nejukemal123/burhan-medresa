import { useEffect, useState } from 'react';
import { FileUp, UserPlus } from 'lucide-react';
import { api, FILE_BASE, QIRAAT_LEVELS } from '../api';
import { formatDisplayDate, toISODate } from '../utils/dateFormatter';

export default function Kitabs() {
  const [kitabs, setKitabs] = useState([]);
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ title: '', qiraatLevel: 'All', pdf: null });
  const [recipient, setRecipient] = useState({ kitabId: '', student: '', receivedDate: toISODate() });

  const load = async () => {
    setKitabs(await api('/api/kitabs'));
    setStudents(await api('/api/students'));
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const upload = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('title', form.title);
    data.append('qiraatLevel', form.qiraatLevel);
    if (form.pdf) data.append('pdf', form.pdf);
    await api('/api/kitabs/upload', { method: 'POST', body: data });
    setForm({ title: '', qiraatLevel: 'All', pdf: null });
    await load();
  };

  const addRecipient = async (e) => {
    e.preventDefault();
    await api(`/api/kitabs/${recipient.kitabId}/recipient`, {
      method: 'POST',
      body: JSON.stringify({ student: recipient.student, receivedDate: recipient.receivedDate }),
    });
    await load();
  };

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold">ኪታቦች · PDFs</h2>
      <form onSubmit={upload} className="card grid gap-3 md:grid-cols-4">
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <select value={form.qiraatLevel} onChange={(e) => setForm({ ...form, qiraatLevel: e.target.value })}>
          {['All', ...QIRAAT_LEVELS].map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
        <input type="file" accept="application/pdf" onChange={(e) => setForm({ ...form, pdf: e.target.files[0] })} />
        <button className="btn-primary">
          <FileUp size={16} /> Upload
        </button>
      </form>

      <form onSubmit={addRecipient} className="card grid gap-3 md:grid-cols-4">
        <select value={recipient.kitabId} onChange={(e) => setRecipient({ ...recipient, kitabId: e.target.value })} required>
          <option value="">Kitab</option>
          {kitabs.map((k) => (
            <option key={k._id} value={k._id}>
              {k.title}
            </option>
          ))}
        </select>
        <select value={recipient.student} onChange={(e) => setRecipient({ ...recipient, student: e.target.value })} required>
          <option value="">Student</option>
          {students.map((s) => (
            <option key={s._id} value={s._id}>
              {s.fullName}
            </option>
          ))}
        </select>
        <input type="date" value={recipient.receivedDate} onChange={(e) => setRecipient({ ...recipient, receivedDate: e.target.value })} />
        <button className="btn-gold">
          <UserPlus size={16} /> Mark received
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {kitabs.map((k) => (
          <article key={k._id} className="card">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold">{k.title}</h3>
                <p className="text-xs text-emerald-700">
                  {k.qiraatLevel} · Uploaded {formatDisplayDate(k.uploadedAt)}
                </p>
              </div>
              {k.isCurrentlyTaught && <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] text-white">Taught now</span>}
            </div>
            {k.pdfUrl && (
              <a className="mt-2 inline-block text-sm font-semibold text-gold-700" href={`${FILE_BASE}${k.pdfUrl}`} target="_blank" rel="noreferrer">
                Open PDF
              </a>
            )}
            <ul className="mt-3 space-y-1 text-sm">
              {(k.recipients || []).map((r) => (
                <li key={r._id}>
                  {r.student?.fullName || 'Student'} — {formatDisplayDate(r.receivedDate)}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
