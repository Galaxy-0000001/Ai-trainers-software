/** Top of the details page: name, ID, type badge, and the trainer status highlighted. */
import { Mail, Phone } from 'lucide-react';

export default function TrainerHeader({ trainer, actions }) {
  return (
    <header className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="hidden shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-lg font-bold text-white shadow-lg shadow-indigo-500/30 sm:grid sm:size-16">
          {trainer.name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">{trainer.name}</h1>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-600">
              {trainer.trainerCode}
            </span>
            {actions && <div className="ml-auto flex shrink-0 gap-2">{actions}</div>}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="size-4" aria-hidden="true" /> {trainer.phone}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Mail className="size-4 shrink-0" aria-hidden="true" /> <span className="truncate">{trainer.email}</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
