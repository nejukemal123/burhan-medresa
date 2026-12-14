import { CalendarDays } from 'lucide-react';
import { formatDateBundle, SESSION_TIME } from '../utils/dateFormatter';

export default function DateHeader({ date, compact = false }) {
  const bundle = formatDateBundle(date);
  return (
    <div className="card overflow-hidden p-0">
      <div className="gold-line" />
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-700 px-5 py-4 text-white">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-gold-500/20 p-2 text-gold-300">
            <CalendarDays size={22} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold-300">የቀን መረጃ · التاريخ</p>
            <p className="mt-1 text-lg font-bold">{bundle.amharicDate}</p>
            <p className="font-display text-base" dir="rtl">
              {bundle.arabicDate}
            </p>
            {!compact && (
              <>
                <p className="mt-1 text-sm text-emerald-100">
                  {bundle.gregorian} · {bundle.iso} · ወር {bundle.monthKey}
                </p>
                <p className="mt-2 text-sm text-gold-200">{SESSION_TIME}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
