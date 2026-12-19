import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { useSidebar } from '../hooks/useSidebar';
import BottomNav from './BottomNav';
import MobileTopBar from './MobileTopBar';
import { NAVIGATION } from './navigation';
import Sidebar from './Sidebar';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const install = useInstallPrompt();
  const items = NAVIGATION[user.role];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const sidebar = useSidebar();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-dvh lg:pl-(--sidebar-space)" style={{ '--sidebar-space': `${sidebar.space}px` }}>
      <Sidebar
        items={items}
        user={user}
        onLogout={handleLogout}
        onInstall={install}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
        sidebar={sidebar}
      />
      <MobileTopBar onLogout={handleLogout} onInstall={install} onMenu={() => setMobileMenuOpen(true)} />

      <main className="mx-auto max-w-7xl px-2 pt-3 pb-20 sm:px-6 sm:pt-6 sm:pb-28 lg:px-10 lg:pt-10 lg:pb-12">
        <Outlet />
      </main>

      <BottomNav items={items} />
    </div>
  );
}
