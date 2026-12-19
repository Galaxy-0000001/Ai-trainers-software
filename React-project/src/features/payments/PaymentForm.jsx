/** Add or edit one Greenlite payment: Greenlite amount -> bank -> commission. */
import { Calculator, CalendarClock } from 'lucide-react';
import AffixInput from '../../components/ui/AffixInput';
import Alert from '../../components/ui/Alert';
import UsdInrFields from '../../components/ui/UsdInrFields';
import Badge from '../../components/ui/Badge';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { cn } from '../../utils/cn';
import { formatDateTime, formatMoney, ordinal } from '../../utils/format';

const YES_NO = [
  { value: 'no', label: 'No' },
  { value: 'yes', label: 'Yes' },
];

function toFormValues(payment) {
  return {
    withdrawalAmountUsd: payment?.withdrawalAmountUsd ?? '',
    dollarPrice: payment?.exchangeRate ?? '', // ₹ for 1 $, only used to fill the INR amount
    withdrawalAmountInr: payment?.withdrawalAmount ?? '',
    tasksPaid: payment?.tasksPaid ?? '',
    receivedAmount: payment?.receivedAmount ?? '',
    receivedDate: payment?.receivedDate ?? '',
    commissionPaid: payment?.commissionPaid ? 'yes' : 'no',
    commissionPercent: payment?.commissionPercent ?? '',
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
      <div className={cn('grid grid-cols-1 gap-3', columns === 3 && 'sm:grid-cols-3', columns === 4 && 'sm:grid-cols-4')}>
        {children}
      </div>
    </fieldset>
  );
}

/** number: which payment this is for the trainer (1 = first). */
export default function PaymentForm({ payment, number, onSubmit, onCancel }) {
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

  /** Received amount × commission % ÷ 100, or null if either is missing. */
  const commissionOf = (values) =>
    values.receivedAmount === '' || values.commissionPercent === ''
      ? null
      : Math.round(((Number(values.receivedAmount) * Number(values.commissionPercent)) / 100) * 100) / 100;

  /** Changing the received amount, the % or "paid?" fills the commission amount. It can still be edited. */
  function handleCommissionInput(event) {
    form.handleChange(event);
    const next = { ...form.values, [event.target.name]: event.target.value };
    const commission = commissionOf(next);
    if (next.commissionPaid === 'yes' && commission !== null && Number.isFinite(commission)) {
      form.setValue('commissionAmount', String(commission));
    }
  }

  const commissionField = (name) => ({ ...field(name), onChange: handleCommissionInput });
  const calculatedCommission = commissionOf(form.values);
  const commissionIsCalculated =
    calculatedCommission !== null && Number(form.values.commissionAmount) === calculatedCommission && form.values.commissionAmount !== '';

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
          <UsdInrFields form={form} names={{ usd: 'withdrawalAmountUsd', price: 'dollarPrice', inr: 'withdrawalAmountInr' }} required />
          <FormField label="Paid tasks" type="number" inputMode="numeric" min="0" step="1" {...field('tasksPaid')} />
        </Step>

        <Step number={2} title="Received in bank">
          <AffixInput label="Amount received" prefix="₹" placeholder="0.00" step="0.01" {...commissionField('receivedAmount')} />
          <FormField label="Received date" type="date" {...field('receivedDate')} />
        </Step>
      </div>

      <Step number={3} title="Commission & notes" columns={4}>
        <FormField label="Commission paid?" as="select" options={YES_NO} {...commissionField('commissionPaid')} />
        <AffixInput label="Commission %" prefix="%" placeholder="e.g. 20" step="0.01" max="100" {...commissionField('commissionPercent')} />
        {commissionPaid ? (
          <>
            <AffixInput
              label="Commission amount"
              prefix="₹"
              required
              placeholder="0.00"
              step="0.01"
              highlight={commissionIsCalculated}
              hint={
                commissionIsCalculated && (
                  <span className="flex items-center gap-1 text-emerald-700">
                    <Calculator className="size-3.5" aria-hidden="true" />
                    {form.values.commissionPercent}% of ₹{form.values.receivedAmount}
                  </span>
                )
              }
              {...field('commissionAmount')}
            />
            <FormField label="Paid on" type="date" {...field('commissionPaidDate')} />
          </>
        ) : (
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Commission due</span>
            <div
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm ring-1 ring-inset',
                calculatedCommission === null ? 'bg-slate-50 text-slate-400 ring-slate-200' : 'bg-amber-50 font-semibold text-amber-800 ring-amber-200',
              )}
            >
              <Calculator className="size-4 shrink-0" aria-hidden="true" />
              {calculatedCommission === null
                ? 'Enter amount received and commission %'
                : `${formatMoney(calculatedCommission)} (${form.values.commissionPercent}% of ${formatMoney(form.values.receivedAmount)})`}
            </div>
          </div>
        )}
        <FormField label="Notes" className="sm:col-span-4" {...field('notes')} />
      </Step>

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel="Save payment" />
    </form>
  );
}
