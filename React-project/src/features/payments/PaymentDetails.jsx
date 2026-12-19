/** Popup with everything about one payment: amounts in $ and ₹, bank, commission, notes. */
import { CalendarClock, CircleCheckBig, HandCoins, Landmark, NotebookPen, Pencil } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { cn } from '../../utils/cn';
import { formatCurrency, formatDate, formatDateTime, formatMoney, formatNumber, ordinal } from '../../utils/format';
import CommissionStatus from './CommissionStatus';

function AmountCard({ currency, value, entered, rate }) {
  const usd = currency === 'USD';
  return (
    <div
      className={cn(
        'rounded-xl p-4 ring-1',
        usd ? 'bg-indigo-50/70 ring-indigo-200/70' : 'bg-emerald-50/70 ring-emerald-200/70',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={cn('text-xs font-semibold', usd ? 'text-indigo-700' : 'text-emerald-700')}>
          {usd ? 'USD amount' : 'INR amount'}
        </p>
        {entered && <Badge tone="slate">Entered</Badge>}
      </div>
      <p className={cn('mt-2 text-2xl font-bold tabular-nums', usd ? 'text-indigo-900' : 'text-emerald-900')}>
        {value === null ? '—' : formatCurrency(value, currency)}
      </p>
      {!entered && rate && <p className="mt-1 text-xs text-slate-500">Saved at 1 USD = {formatMoney(rate)}</p>}
    </div>
  );
}

function Detail({ icon: Icon, label, tone, children }) {
  return (
    <div className="flex gap-3 rounded-xl border border-slate-200 p-4">
      <div className={cn('grid size-9 shrink-0 place-items-center rounded-lg', tone)}>
        <Icon className="size-4" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <div className="mt-0.5 text-sm text-slate-900">{children}</div>
      </div>
    </div>
  );
}

export default function PaymentDetails({ payment, canEdit, onEdit, onClose }) {
  const enteredUsd = payment.withdrawalCurrency === 'USD';

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 px-4 py-3">
        <Badge tone={payment.number === 1 ? 'violet' : 'indigo'} size="lg">
          {ordinal(payment.number)} payment
        </Badge>
        <span className="flex items-center gap-1.5 text-sm text-slate-600">
          <CalendarClock className="size-4" aria-hidden="true" />
          Entered on {formatDateTime(payment.createdAt)}
        </span>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-900">Greenlite amount</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <AmountCard currency="USD" value={payment.withdrawalAmountUsd} entered={enteredUsd} rate={payment.exchangeRate} />
          <AmountCard currency="INR" value={payment.withdrawalAmount} entered={!enteredUsd} rate={payment.exchangeRate} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Detail icon={CircleCheckBig} label="Paid tasks" tone="bg-sky-50 text-sky-600">
          <p className="text-lg font-bold tabular-nums">{payment.tasksPaid === null ? '—' : formatNumber(payment.tasksPaid)}</p>
        </Detail>
        <Detail icon={Landmark} label="Received in bank" tone="bg-emerald-50 text-emerald-600">
          <p className="text-lg font-bold text-emerald-700 tabular-nums">{formatMoney(payment.receivedAmount)}</p>
          <p className="text-xs text-slate-500">{payment.receivedDate ? `on ${formatDate(payment.receivedDate)}` : 'Not received yet'}</p>
        </Detail>
        <Detail icon={HandCoins} label="Commission" tone="bg-violet-50 text-violet-600">
          <div className="flex flex-wrap items-center gap-2">
            <CommissionStatus paid={payment.commissionPaid} />
            {payment.commissionPaid && <span className="font-bold tabular-nums">{formatMoney(payment.commissionAmount)}</span>}
          </div>
          {payment.commissionPaidDate && <p className="mt-1 text-xs text-slate-500">on {formatDate(payment.commissionPaidDate)}</p>}
        </Detail>
        <Detail icon={NotebookPen} label="Notes" tone="bg-amber-50 text-amber-600">
          <p className={cn('break-words whitespace-pre-wrap', !payment.notes && 'text-slate-400')}>{payment.notes || 'No notes'}</p>
        </Detail>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        {canEdit && (
          <Button icon={Pencil} onClick={onEdit}>
            Edit payment
          </Button>
        )}
      </div>
    </div>
  );
}
