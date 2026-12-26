import { cn } from '../../utils/cn';

/** White rounded panel. `flush` removes the padding (for tables). */
export function Card({ flush = false, className, children, ...props }) {
  return (
    <section
      {...props}
      className={cn('rounded-2xl border border-slate-200/80 bg-white shadow-sm', !flush && 'p-5 sm:p-6', className)}
    >
      {children}
    </section>
  );
}

/** Title row inside a card, with an optional action on the right. */
export function CardHeader({ title, description, action, className }) {
  return (
    <div className={cn('mb-4 flex flex-wrap items-start justify-between gap-3', className)}>
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}
