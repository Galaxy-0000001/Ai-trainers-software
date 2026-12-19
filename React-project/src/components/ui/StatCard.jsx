import { cn } from '../../utils/cn';

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  sky: 'bg-sky-50 text-sky-600',
  violet: 'bg-violet-50 text-violet-600',
  rose: 'bg-rose-50 text-rose-600',
  slate: 'bg-slate-100 text-slate-600',
};

/** A headline number with a tinted icon. */
export default function StatCard({ label, value, hint, icon: Icon, tone = 'indigo' }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm sm:gap-4 sm:rounded-2xl sm:p-5">
      {Icon && (
        <div className={cn('grid size-8 shrink-0 place-items-center rounded-lg sm:size-11 sm:rounded-xl', TONES[tone])}>
          <Icon className="size-4 sm:size-5" aria-hidden="true" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-[8px] font-medium text-slate-500 sm:text-sm">{label}</p>
        <p className="mt-0.5 truncate text-base font-bold tracking-tight text-slate-900 tabular-nums sm:mt-1 sm:text-2xl">{value}</p>
        {hint && <p className="mt-0 text-[8px] text-slate-500 sm:mt-0.5 sm:text-xs">{hint}</p>}
      </div>
    </div>
  );
}
