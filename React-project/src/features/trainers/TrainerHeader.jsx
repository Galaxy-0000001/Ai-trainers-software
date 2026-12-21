/** Top of the details page: name, ID, type badge, and the trainer status highlighted. */
import { Mail, Phone } from 'lucide-react';
import RoleBadge from '../../components/RoleBadge';
import TrainerStatusBadge, { STATUS_STYLE } from '../../components/TrainerStatusBadge';
import { cn } from '../../utils/cn';
import { formatCheckInDate } from '../../utils/format';

const STATUS_BAR = {
  sky: 'from-sky-500 to-sky-400',
  indigo: 'from-indigo-600 to-indigo-400',
  amber: 'from-amber-500 to-amber-300',
  violet: 'from-violet-600 to-violet-400',
  emerald: 'from-emerald-600 to-emerald-400',
  rose: 'from-rose-600 to-rose-400',
  slate: 'from-slate-500 to-slate-400',
};

export default function TrainerHeader({ trainer, actions }) {
  const tone = (STATUS_STYLE[trainer.status] ?? STATUS_STYLE.inactive).tone;

  return (
    <header className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className={cn('h-2 bg-gradient-to-r', STATUS_BAR[tone])} />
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
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <TrainerStatusBadge status={trainer.status} size="lg" />
            <RoleBadge role={trainer.role} size="lg" />
          </div>
          {(trainer.checkInNumber || trainer.checkInDate || trainer.checkInStatus) && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-slate-100 px-2 py-1 font-semibold text-slate-600">
                {trainer.checkInNumber ? `${trainer.checkInNumber} - Check-in` : 'Check-in'}
              </span>
              <span
                className={cn(
                  'rounded-md px-2 py-1 font-semibold',
                  trainer.checkInStatus === 'done'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700',
                )}
              >
                {trainer.checkInStatus === 'done' ? 'Done' : 'Pending'}
              </span>
              <span className="text-slate-500">{formatCheckInDate(trainer.checkInDate)}</span>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="size-4" aria-hidden="true" /> {trainer.phone}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Mail className="size-4 shrink-0" aria-hidden="true" /> <span className="truncate">{trainer.email}</span>
            </span>
          </div>
        </div>

        {actions && <div className="flex gap-2 sm:self-start">{actions}</div>}
      </div>
    </header>
  );
}
