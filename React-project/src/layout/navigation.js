import { AppWindow, Building2, Calculator, LayoutDashboard, ListChecks, MessageCircle, NotebookPen, Receipt, TableProperties, UserPlus, UserRound, Users } from 'lucide-react';

/** Menu items for each role. Used by the sidebar (desktop) and bottom bar (phone). */
export const NAVIGATION = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/trainers', label: 'AI Trainers', icon: Users },
    { to: '/admin/leads', label: 'Leads', icon: UserPlus },
    { to: '/admin/hospital-leads', label: 'Hospital leads', icon: Building2 },
    { to: '/admin/export-data', label: 'Export data', icon: TableProperties },
    { to: '/admin/notes', label: 'Notes', icon: NotebookPen },
    { to: '/admin/expenses', label: 'Expenses', icon: Receipt },
    { to: '/admin/whatsapp-templates', label: 'WhatsApp templates', icon: MessageCircle },
    { to: '/admin/commission-calculator', label: 'Commission calculator', icon: Calculator },
    { to: '/admin/greenlight', label: 'Greenlight', icon: AppWindow },
  ],
  trainer: [
    { to: '/my-profile', label: 'My profile', icon: UserRound },
    { to: '/greenlight', label: 'Greenlight', icon: AppWindow },
  ],
  lead: [
    { to: '/lead/home', label: 'My onboarding', icon: ListChecks },
    { to: '/lead/greenlight', label: 'Greenlight', icon: AppWindow },
  ],
};
