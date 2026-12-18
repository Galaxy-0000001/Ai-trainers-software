import { cn } from '../../utils/cn';

/** A small switch between a few options. options: [{ value, label }] */
export default function Segmented({ options, value, onChange, label, className }) {
  return (
    <div className={cn('inline-flex rounded-lg bg-slate-200/60 p-1', className)} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            'flex-1 cursor-pointer rounded-md px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition',
            value === option.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
