import { cn } from '../../utils/cn';

/** Number input with a symbol inside on the left ($, ₹) and optional text on the right. */
export default function AffixInput({ label, name, prefix, suffix, error, hint, highlight, required, allowNegative = false, size = 'md', ...inputProps }) {
  const id = `field-${name}`;
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="truncate text-sm font-medium whitespace-nowrap text-slate-700">
        {label}
        {required && <span className="text-rose-500"> *</span>}
      </label>
      <div
        className={cn(
          'flex items-center rounded-lg shadow-xs ring-1 ring-inset focus-within:ring-2 focus-within:ring-indigo-600',
          error ? 'ring-rose-400' : highlight ? 'bg-emerald-50 ring-emerald-300' : 'bg-white ring-slate-300',
        )}
      >
        <span className={cn('pl-3 text-sm font-semibold', highlight ? 'text-emerald-700' : 'text-slate-400')}>{prefix}</span>
        <input
          id={id}
          name={name}
          type="number"
          inputMode="decimal"
          min={allowNegative ? undefined : '0'}
          required={required}
          className={cn(
            'block w-full min-w-0 border-0 bg-transparent px-2 tabular-nums placeholder:text-slate-400 focus:outline-none',
            size === 'lg' ? 'py-3.5 text-lg' : 'py-1.5 text-sm',
            highlight ? 'font-semibold text-emerald-900' : 'text-slate-900',
          )}
          {...inputProps}
        />
        {suffix && <span className="pr-3 text-xs whitespace-nowrap text-slate-400">{suffix}</span>}
      </div>
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : (
        hint && <div className="text-xs text-slate-500">{hint}</div>
      )}
    </div>
  );
}
