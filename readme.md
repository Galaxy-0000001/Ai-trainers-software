# AI Trainers — Frontend

React (Vite) + Tailwind CSS dashboard for admins and AI trainers. It is a **Progressive Web App**:
on a phone, open it in Chrome / Safari and choose *Install app* / *Add to Home Screen*. Talks to the backend in
`Ai-trainers-software-backend`.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173 (API calls to /api go to localhost:5000)
npm run build      # production build in dist/
```

If the API runs on another domain, copy `.env.example` to `.env` and set `VITE_API_URL`.

## Who sees what

**Admin** (logs in with admin email)
- **Dashboard**: headline numbers, money flow per month, trainers by status and type, growth,
  top trainers, and who still owes commission. Every chart has a *Table* view.
- *AI Trainers* list: ID, name, mobile no., type, status. Search, filter by status, click to open.
- **Leads**: name, email, phone, LinkedIn. **Convert** opens the trainer form pre-filled with the lead.
- *Add AI trainer* form: ID, name, type, status, email, phone, LinkedIn ID, Greenlite login, Hirepower login, referral name, description, optional 1 & 2.
- Details page with the trainer **status highlighted** at the top, an **Edit details** button that turns every field into a form, plus tabs:
  - **Basic info**, **Contact info** (incl. platform logins, passwords hidden behind *Show*)
  - **Payments** (Greenlite only): withdrawn → received in bank → commission, with totals and *Add payment*
  - **Commission**: paid or not per bank payment, *Set / Change* it, and a % calculator
  - **Project history**: projects, tasks done, paid tasks, amount received

**AI Trainer** (logs in with their Greenlite email + password)
- The same details page, read-only.
- Can press **Update progress** on a project to *increase* tasks and amount.
  Lowering a number is blocked — they must ask an admin.

## Folder structure

```
src/
  main.jsx, App.jsx    Entry point and routes (pages load on demand)
  index.css            Tailwind import + shared table classes
  config.js            API URL and currency (INR) in one place
  api/                 One file per backend resource; http.js is the only fetch()
  auth/                Login state (AuthContext) and role-based route guard
  hooks/               useFetch, useForm, useDebounced, useInstallPrompt
  components/ui/       Design system: Button, Card, Badge, FormField, Modal, Tabs, StatCard, …
  components/          App badges: TrainerStatusBadge (colour + icon per status), RoleBadge, LinkedinLink
  layout/              Sidebar (desktop), top bar + bottom tab bar (phone)
  features/
    dashboard/         Charts (Recharts) and the commission follow-up list
    trainers/          Trainer form, header, profile page, info tabs
    payments/          Payments tab, commission tab, calculator, forms
    projects/          Projects tab, project form, progress form
    leads/             Lead form and status badge
  pages/               Route screens; they only put features together
  utils/               Formatting, option labels, cn() for class names
public/                App icons and favicon (PWA)
```

Colours: indigo is the brand colour, and status colours always come with an icon.
Chart colours are in `features/dashboard/chartTheme.jsx`, a colour-blind-safe set used in a fixed order.
