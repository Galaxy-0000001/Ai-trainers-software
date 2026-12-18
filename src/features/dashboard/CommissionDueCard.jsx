/** Trainers with bank payments that have no commission recorded yet. */
import { Link } from 'react-router-dom';
import { ChevronRight, PartyPopper } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import { Card, CardHeader } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import { formatMoney } from '../../utils/format';

export default function CommissionDueCard({ data, className }) {
  return (
    <Card className={className}>
      <CardHeader title="Commission to follow up" description="Money reached the bank, commission not paid yet" />

      {data.length === 0 ? (
        <EmptyState title="All commission is paid" icon={PartyPopper} />
      ) : (
        <ul className="-mx-2 divide-y divide-slate-100">
          {data.map((trainer) => (
            <li key={trainer.id}>
              <Link
                to={`/admin/trainers/${trainer.id}`}
                className="flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-slate-50"
              >
                <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-amber-50 text-sm font-bold text-amber-700">
                  {trainer.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900">{trainer.name}</p>
                  <p className="text-xs text-slate-500">
                    {trainer.trainerCode} · {formatMoney(trainer.received)} received
                  </p>
                </div>
                <Badge tone="amber">
                  {trainer.payments} payment{trainer.payments === 1 ? '' : 's'}
                </Badge>
                <ChevronRight className="size-4 text-slate-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
