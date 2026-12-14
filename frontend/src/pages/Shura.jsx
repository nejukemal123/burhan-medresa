import { useEffect, useState } from 'react';
import { api } from '../api';
import { formatDisplayDate, toISODate, WEEKDAYS_AM } from '../utils/dateFormatter';

export default function Shura() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '',
    audience: 'Ustaz_Only',
    frequency: 'Weekly',
    shuraDate: toISODate(),
    dayOfWeek: WEEKDAYS_AM[5],
    time: '16:30',
    agenda: '',
  });

  const load = async () => {
    setItems(await api('/api/programs/shura'));
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (editing) {
      await api(`/api/programs/shura/${editing}`, { method: 'PUT', body: JSON.stringify(form) });
      setEditing(null);
    } else {
      await api('/api/programs/shura', { method: 'POST', body: JSON.stringify(form) });
    }
    setForm({ ...form, title: '', agenda: '' });
    await load();
  };

  const startEdit = (item) => {
    setEditing(item._id);
    setForm({
      title: item.title,
      audience: item.audience,
      frequency: item.frequency,
      shuraDate: toISODate(item.shuraDate),
      dayOfWeek: item.dayOfWeek,
      time: item.time,
      agenda: item.agenda,
    });
  };

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold">ሹራ · Shura</h2>
      <form onSubmit={submit} className="card grid gap-3 md:grid-cols-2">
        <input placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
          <option value="Ustaz_Only">Ustaz only</option>
          <option value="With_Students">With students</option>
        </select>
        <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
          <option>Weekly</option>
          <option>Bi-weekly</option>
          <option>Monthly</option>
        </select>
        <select value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}>
          {WEEKDAYS_AM.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <input type="date" value={form.shuraDate} onChange={(e) => setForm({ ...form, shuraDate: e.target.value })} />
        <input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
        <textarea
          className="md:col-span-2 min-h-24"
          placeholder="Agenda"
          value={form.agenda}
          onChange={(e) => setForm({ ...form, agenda: e.target.value })}
        />
        <button className="btn-primary md:col-span-2">{editing ? 'Update shura' : 'Create shura'}</button>
      </form>

      {items.map((item) => (
        <article key={item._id} className="card">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold">{item.title}</h3>
              <p className="text-sm text-emerald-700">
                {item.audience === 'Ustaz_Only' ? 'ለኡስታዞች ብቻ' : 'ከተማሪዎች ጋር'} · {item.frequency} · {item.dayOfWeek} {item.time}
              </p>
              <p className="text-xs">
                Date {formatDisplayDate(item.shuraDate)} · Updated {formatDisplayDate(item.updatedAt)}
              </p>
              <p className="mt-2 text-sm">{item.agenda}</p>
            </div>
            <button className="btn-ghost" onClick={() => startEdit(item)}>
              Edit
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
