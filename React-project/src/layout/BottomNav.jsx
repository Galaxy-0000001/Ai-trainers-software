/** Phone tab bar, like a native app. Hidden when there is only one page. */
import { NavLink } from 'react-router-dom';
import { cn } from '../utils/cn';

export default function BottomNav({ items }) {
  if (items.length < 2) return null;
  const mobileItems = items.filter((item) =>
    ['/admin/dashboard', '/admin/trainers', '/admin/leads', '/admin/hospital-leads'].includes(item.to),
  );
  const visibleItems = mobileItems.length >= 2 ? mobileItems : items;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 overflow-x-auto border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      <div className="flex min-w-full" style={{ width: `max(100%, ${visibleItems.length * 96}px)` }}>
        {visibleItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn('flex min-w-24 flex-1 flex-col items-center gap-0 px-0.5 py-1 text-[9px] font-semibold leading-tight whitespace-nowrap', isActive ? 'text-indigo-600' : 'text-slate-500')
            }
          >
            {({ isActive }) => (
              <>
                <span className={cn('rounded-full px-2 py-0.5 transition', isActive && 'bg-indigo-50')}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
