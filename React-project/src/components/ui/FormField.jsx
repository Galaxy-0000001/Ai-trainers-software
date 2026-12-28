/**
 * Label + input + error message.
 *   as="input" (default) | "select" | "textarea"
 *   options for select: [{ value, label }]
 */
import { cn } from '../../utils/cn';

const CONTROL =
  'block w-full rounded-lg border-0 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-xs ring-1 ring-inset ' +
  'placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-600 focus:outline-none disabled:bg-slate-50';

export default function FormField({ label, name, error, hint, as = 'input', options = [], className, labelClassName, ...inputProps }) {
  const id = `field-${name}`;
  const controlClasses = cn(CONTROL, error ? 'ring-rose-400' : 'ring-slate-300');

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('font-medium text-slate-700', labelClassName || 'text-sm')}>
        {label}
        {inputProps.required && <span className="text-rose-500"> *</span>}
      </label>

      {as === 'select' && (
        <select id={id} name={name} className={cn(controlClasses, 'pr-8')} {...inputProps}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
      {as === 'textarea' && <textarea id={id} name={name} className={controlClasses} {...inputProps} />}
      {as === 'input' && <input id={id} name={name} className={controlClasses} {...inputProps} />}

      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : (
        hint && <p className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}
