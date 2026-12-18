import { LayoutDashboard, UserPlus, UserRound, Users } from 'lucide-react';

/** Menu items for each role. Used by the sidebar (desktop) and bottom bar (phone). */
export const NAVIGATION = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/trainers', label: 'AI Trainers', icon: Users },
    { to: '/admin/leads', label: 'Leads', icon: UserPlus },
  ],
  trainer: [{ to: '/my-profile', label: 'My profile', icon: UserRound }],
};
