/** Add or edit one Greenlite payment: Greenlite amount -> bank -> commission. */
import { CalendarClock } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import Badge from '../../components/ui/Badge';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import MoneyInput from '../../components/ui/MoneyInput';
import { useExchangeRate } from '../../hooks/useExchangeRate';
import { useForm } from '../../hooks/useForm';
import { cn } from '../../utils/cn';
import { formatDateTime, ordinal } from '../../utils/format';

const YES_NO = [
  { value: 'no', label: 'No' },
  { value: 'yes', label: 'Yes' },
];

function toFormValues(payment) {
  const currency = payment?.withdrawalCurrency ?? 'USD'; // Greenlite pays in dollars, so new payments start in USD
  const amount = currency === 'USD' ? payment?.withdrawalAmountUsd : payment?.withdrawalAmount;
  return {
    withdrawalAmount: amount ?? '',
    withdrawalCurrency: currency,
    tasksPaid: payment?.tasksPaid ?? '',
    receivedAmount: payment?.receivedAmount ?? '',
    receivedDate: payment?.receivedDate ?? '',
    commissionPaid: payment?.commissionPaid ? 'yes' : 'no',
    commissionAmount: payment?.commissionAmount ?? '',
    commissionPaidDate: payment?.commissionPaidDate ?? '',
    notes: payment?.notes ?? '',
  };
}

function Step({ number, title, columns = 1, className, children }) {
  return (
    <fieldset className={cn('rounded-xl border border-slate-200 px-4 pt-1 pb-4', className)}>
      <legend className="flex items-center gap-2 px-1 text-sm font-semibold text-slate-900">
        <span className="grid size-5 place-items-center rounded-full bg-indigo-600 text-[11px] text-white">{number}</span>
        {title}
      </legend>
      <div className={cn('grid grid-cols-1 gap-3', columns === 3 && 'sm:grid-cols-3')}>{children}</div>
    </fieldset>
  );
}

/** number: which payment this is for the trainer (1 = first). */
export default function PaymentForm({ payment, number, onSubmit, onCancel }) {
  const liveRate = useExchangeRate();
  // An existing payment keeps the rate it was saved with; a new one uses today's.
  const rate = payment?.exchangeRate ?? liveRate?.usdInr;

  const form = useForm(toFormValues(payment), (values) =>
    onSubmit({ ...values, commissionPaid: values.commissionPaid === 'yes' }),
  );

  const field = (name) => ({
    name,
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
  });

  const commissionPaid = form.values.commissionPaid === 'yes';

  return (
    <form className="grid grid-cols-1 gap-4" onSubmit={form.handleSubmit} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-indigo-50/70 px-3 py-1.5 text-sm">
        <Badge tone="indigo">{ordinal(number)} payment</Badge>
        <span className="flex items-center gap-1.5 text-xs text-slate-600">
          <CalendarClock className="size-3.5" aria-hidden="true" />
          {payment ? `Entered on ${formatDateTime(payment.createdAt)}` : 'Date & time are recorded when you save'}
        </span>
      </div>

      <Alert>{form.formError}</Alert>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Step number={1} title="Withdrawn from Greenlite">
          <MoneyInput
            label="Greenlite amount"
            name="withdrawalAmount"
            currencyName="withdrawalCurrency"
            amount={form.values.withdrawalAmount}
            currency={form.values.withdrawalCurrency}
            rate={rate}
            onChange={form.handleChange}
            error={form.errors.withdrawalAmount}
            required
          />
          <FormField label="Paid tasks" type="number" inputMode="numeric" min="0" step="1" {...field('tasksPaid')} />
        </Step>

        <Step number={2} title="Received in bank">
          <FormField label="Amount received (₹)" type="number" inputMode="decimal" min="0" step="0.01" {...field('receivedAmount')} />
          <FormField label="Received date" type="date" {...field('receivedDate')} />
        </Step>
      </div>

      <Step number={3} title="Commission & notes" columns={3}>
        <FormField label="Commission paid to us?" as="select" options={YES_NO} {...field('commissionPaid')} />
        {commissionPaid ? (
          <>
            <FormField label="Commission amount" type="number" inputMode="decimal" min="0" step="0.01" required {...field('commissionAmount')} />
            <FormField label="Commission paid on" type="date" {...field('commissionPaidDate')} />
            <FormField label="Notes" className="sm:col-span-3" {...field('notes')} />
          </>
        ) : (
          <FormField label="Notes" className="sm:col-span-2" {...field('notes')} />
        )}
      </Step>

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel="Save payment" />
    </form>
  );
}
