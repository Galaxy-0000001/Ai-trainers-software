/** Phone header: brand, install, log out. */
import { Download, LogOut, Menu } from 'lucide-react';
import BrandMark from './BrandMark';

export default function MobileTopBar({ onLogout, onInstall, onMenu }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur lg:hidden">
      <div className="flex h-14 items-center gap-2">
        <button type="button" onClick={onMenu} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Open menu">
          <Menu className="size-5" />
        </button>
        <BrandMark />
      </div>
      <div className="flex items-center gap-1">
        {onInstall && (
          <button type="button" onClick={onInstall} className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50" aria-label="Install app">
            <Download className="size-5" />
          </button>
        )}
        <button type="button" onClick={onLogout} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Log out">
          <LogOut className="size-5" />
        </button>
      </div>
    </header>
  );
}
