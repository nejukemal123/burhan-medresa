import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpenCheck, Lock, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('0911000003');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(phone, password);
      navigate('/attendance');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center pattern-bg px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-700 to-emerald-900 text-gold-300 shadow-card">
            <BookOpenCheck size={32} />
          </div>
          <h1 className="text-3xl font-bold text-emerald-950">ብርሃን መድረሳ</h1>
          <p className="mt-1 font-display text-xl text-gold-600" dir="rtl">
            نور المدرسة
          </p>
          <p className="mt-2 text-sm text-emerald-800">Student Attendance & Madrasah Management</p>
        </div>
        <form onSubmit={onSubmit} className="card space-y-4 p-6">
          <div className="gold-line -mx-6 -mt-6 mb-2" />
          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}
          <label className="block text-sm font-medium">
            ስልክ ቁጥር / Phone
            <div className="relative mt-1">
              <Phone className="absolute left-3 top-3 text-emerald-600" size={16} />
              <input className="pl-9" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </label>
          <label className="block text-sm font-medium">
            የይለፍ ቃል / Password
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-3 text-emerald-600" size={16} />
              <input
                type="password"
                className="pl-9"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </label>
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'እየገባ ነው...' : 'ግባ · Login'}
          </button>
          <p className="text-center text-xs text-emerald-700">
            Owner 0911000001 · Admin 0911000002 · Ustaz 0911000003 · password 123456
          </p>
        </form>
      </div>
    </div>
  );
}
