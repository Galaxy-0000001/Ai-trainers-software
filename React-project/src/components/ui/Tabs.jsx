import { cn } from '../../utils/cn';

/** tabs: [{ key, label, icon }]. Scrolls sideways on small screens. */
export default function Tabs({ tabs, active, onChange }) {
  return (
    <nav className="w-full" role="tablist">
      <div className="grid w-full grid-flow-col auto-cols-fr gap-0.5 rounded-lg bg-slate-200/60 p-0.5">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active === key}
            onClick={() => onChange(key)}
            className={cn(
              'inline-flex min-w-0 cursor-pointer items-center justify-center gap-0 rounded-lg px-0.5 py-1 text-[9px] font-semibold leading-tight text-center whitespace-nowrap transition sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-sm',
              active === key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900',
            )}
          >
            {Icon && <Icon className="size-3.5 sm:size-4" aria-hidden="true" />}
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
