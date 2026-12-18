import { cn } from '../../utils/cn';

const TONES = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  sky: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/25',
  rose: 'bg-rose-50 text-rose-700 ring-rose-600/20',
};

/** Small coloured pill. tone: slate | indigo | sky | violet | emerald | amber | rose */
export default function Badge({ tone = 'slate', icon: Icon, size = 'sm', className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-semibold whitespace-nowrap ring-1 ring-inset',
        size === 'lg' ? 'px-3 py-1 text-sm' : 'px-2.5 py-0.5 text-xs',
        TONES[tone],
        className,
      )}
    >
      {Icon && <Icon className={size === 'lg' ? 'size-4' : 'size-3.5'} aria-hidden="true" />}
      {children}
    </span>
  );
}
