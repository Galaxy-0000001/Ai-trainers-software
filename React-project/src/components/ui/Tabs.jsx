import { cn } from '../../utils/cn';

/** tabs: [{ key, label, icon }]. Scrolls sideways on small screens. */
export default function Tabs({ tabs, active, onChange }) {
  return (
    <nav className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist">
      <div className="inline-flex min-w-full gap-1 rounded-xl bg-slate-200/60 p-1 sm:min-w-0">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active === key}
            onClick={() => onChange(key)}
            className={cn(
              'inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition sm:flex-none',
              active === key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900',
            )}
          >
            {Icon && <Icon className="size-4" aria-hidden="true" />}
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}
