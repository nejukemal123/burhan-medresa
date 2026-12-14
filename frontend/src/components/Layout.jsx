import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarCheck,
  GraduationCap,
  LogOut,
  MoonStar,
  NotebookPen,
  Sun,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusPill from './StatusPill';

const links = [
  { to: '/attendance', label: 'መገኘት', sub: 'Attendance', icon: CalendarCheck },
  { to: '/students', label: 'ተማሪዎች', sub: "Qira'at", icon: Users },
  { to: '/kitabs', label: 'ኪታቦች', sub: 'PDFs', icon: BookOpen },
  { to: '/summer', label: 'የበጋ ፕሮግራም', sub: 'Summer', icon: Sun },
  { to: '/exams', label: 'ፈተና', sub: 'Exams', icon: GraduationCap },
  { to: '/shura', label: 'ሹራ', sub: 'Shura', icon: MoonStar },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen pattern-bg">
      <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-emerald-950/95 text-white backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-600 text-emerald-950 shadow-gold">
              <NotebookPen size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">ብርሃን መድረሳ</h1>
              <p className="text-xs text-gold-300">Burhan Medresa · نور المدرسة</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill />
            <div className="rounded-full border border-gold-500/40 bg-emerald-900 px-3 py-1 text-xs">
              {user?.fullName} · {user?.role}
            </div>
            <button
              className="btn-ghost !border-emerald-700 !bg-transparent !py-1.5 !text-white hover:!bg-emerald-800"
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              <LogOut size={16} /> ውጣ
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 pb-2">
          {links.map(({ to, label, sub, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${
                  isActive
                    ? 'bg-gold-500 text-emerald-950 shadow-gold'
                    : 'text-emerald-100 hover:bg-emerald-800'
                }`
              }
            >
              <Icon size={16} />
              <span>
                {label}
                <span className="ml-1 text-[10px] opacity-80">{sub}</span>
              </span>
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
