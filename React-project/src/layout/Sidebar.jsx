/** Desktop navigation (lg screens and up). */
import { NavLink } from 'react-router-dom';
import { Download, LogOut, X } from 'lucide-react';
import { cn } from '../utils/cn';
import BrandMark from './BrandMark';

export default function Sidebar({ items, user, onLogout, onInstall, mobileOpen = false, onMobileClose }) {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
          onClick={onMobileClose}
          aria-label="Close menu"
        />
      )}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 transition-transform duration-300 lg:z-auto lg:translate-x-0',
        mobileOpen ? 'translate-x-0' : '-translate-x-full',
      )}>
      <div className="flex items-center justify-between px-6 py-6">
        <BrandMark dark />
        <button type="button" onClick={onMobileClose} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Close menu">
          <X className="size-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition',
                isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-400 hover:bg-white/5 hover:text-white',
              )
            }
            onClick={onMobileClose}
          >
            <Icon className="size-5" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-4">
        {onInstall && (
          <button
            type="button"
            onClick={onInstall}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-indigo-300 hover:bg-white/5"
          >
            <Download className="size-4" /> Install app
          </button>
        )}
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo-500 text-sm font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.name}</p>
            <p className="text-xs text-slate-400">{user.role === 'admin' ? 'Admin' : 'AI Trainer'}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
      </aside>
    </>
  );
}
