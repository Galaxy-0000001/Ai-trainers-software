/**
 * Navigation. Phones/tablets: a drawer opened from the top bar.
 * Desktop (lg and up): fixed on the left; can be collapsed to icons with the
 * arrow button, and resized by dragging its right edge (double-click resets).
 */
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Download, LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { cn } from '../utils/cn';
import BrandMark from './BrandMark';

function ResizeHandle({ sidebar, onDragging }) {
  function startDrag(event) {
    event.preventDefault();
    const startX = event.clientX;
    const startWidth = sidebar.width;
    onDragging(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const move = (moveEvent) => sidebar.setWidth(startWidth + moveEvent.clientX - startX);
    const stop = () => {
      onDragging(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
  }

  function resizeWithKeys(event) {
    if (event.key === 'ArrowLeft') sidebar.setWidth(sidebar.width - 16);
    if (event.key === 'ArrowRight') sidebar.setWidth(sidebar.width + 16);
  }

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      aria-valuenow={sidebar.width}
      tabIndex={0}
      title="Drag to resize · double-click to reset"
      onPointerDown={startDrag}
      onDoubleClick={sidebar.resetWidth}
      onKeyDown={resizeWithKeys}
      className="group absolute inset-y-0 -right-1.5 hidden w-3 cursor-col-resize lg:block focus:outline-none"
    >
      <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-transparent transition group-hover:bg-indigo-500 group-focus-visible:bg-indigo-500 group-active:bg-indigo-400" />
    </div>
  );
}

export default function Sidebar({ items, user, onLogout, onInstall, mobileOpen = false, onMobileClose, sidebar }) {
  const [dragging, setDragging] = useState(false);
  const collapsed = sidebar.collapsed;
  // Only hide labels on desktop; the phone drawer always shows them
  const hideWhenCollapsed = collapsed && 'lg:hidden';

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
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 lg:z-30 lg:w-(--sidebar-space) lg:translate-x-0',
          !dragging && 'transition-[transform,width] duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className={cn('flex items-center justify-between gap-2 px-5 py-5', collapsed && 'lg:flex-col lg:px-2')}>
          <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
            <BrandMark dark />
          </div>
          <button
            type="button"
            onClick={sidebar.toggle}
            className="hidden rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:block"
            aria-label={collapsed ? 'Open sidebar' : 'Close sidebar'}
            title={collapsed ? 'Open sidebar' : 'Close sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
          </button>
          <button type="button" onClick={onMobileClose} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden" aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>

        <nav className={cn('flex-1 space-y-1 overflow-y-auto px-3', collapsed && 'lg:px-2')}>
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition',
                  collapsed && 'lg:justify-center lg:px-0',
                  isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' : 'text-slate-400 hover:bg-white/5 hover:text-white',
                )
              }
              onClick={onMobileClose}
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              <span className={cn('truncate', hideWhenCollapsed)}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className={cn('space-y-2 border-t border-white/10 p-4', collapsed && 'lg:p-2')}>
          {onInstall && (
            <button
              type="button"
              onClick={onInstall}
              title={collapsed ? 'Install app' : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-indigo-300 hover:bg-white/5',
                collapsed && 'lg:justify-center lg:px-0',
              )}
            >
              <Download className="size-4 shrink-0" /> <span className={cn(hideWhenCollapsed)}>Install app</span>
            </button>
          )}
          <div className={cn('flex items-center gap-3 rounded-xl bg-white/5 p-3', collapsed && 'lg:flex-col lg:gap-2 lg:p-2')}>
            <div
              className="grid size-9 shrink-0 place-items-center rounded-full bg-indigo-500 text-sm font-bold text-white"
              title={collapsed ? user.name : undefined}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className={cn('min-w-0 flex-1', hideWhenCollapsed)}>
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="text-xs text-slate-400">{{ admin: 'Admin', trainer: 'AI Trainer', lead: 'Lead' }[user.role]}</p>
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

        {!collapsed && <ResizeHandle sidebar={sidebar} onDragging={setDragging} />}
      </aside>
    </>
  );
}
