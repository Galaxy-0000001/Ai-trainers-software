/**
 * Set or change whether commission was paid on one payment, and how much.
 * Commission amount = received in bank × commission % ÷ 100 (can be edited).
 */
import { Calculator } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { cn } from '../../utils/cn';
import { formatDate, formatDateTime, formatMoney, ordinal, today } from '../../utils/format';
import GreenliteAmount from './GreenliteAmount';

export default function CommissionForm({ payment, onSubmit, onCancel }) {
  const form = useForm(
    {
      commissionPaid: payment.commissionPaid,
      commissionPercent: payment.commissionPercent ?? '',
      commissionAmount: payment.commissionAmount ?? '',
      commissionPaidDate: payment.commissionPaidDate ?? today(),
    },
    onSubmit,
  );

  const received = payment.receivedAmount === null ? null : Number(payment.receivedAmount);
  const commissionFor = (percent) =>
    received === null || percent === '' ? null : Math.round(((received * Number(percent)) / 100) * 100) / 100;
  const calculated = commissionFor(form.values.commissionPercent);

  /** Changing the % or ticking "paid" fills the commission amount. */
  function handleCommissionInput(event) {
    form.handleChange(event);
    const { name, type, value, checked } = event.target;
    const next = { ...form.values, [name]: type === 'checkbox' ? checked : value };
    const amount = commissionFor(next.commissionPercent);
    if (next.commissionPaid && amount !== null && Number.isFinite(amount)) form.setValue('commissionAmount', String(amount));
  }

  const isCalculated = calculated !== null && form.values.commissionAmount !== '' && Number(form.values.commissionAmount) === calculated;

  return (
    <form className="grid grid-cols-1 gap-5" onSubmit={form.handleSubmit} noValidate>
      <Alert>{form.formError}</Alert>

      <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
        <div>
          <p className="text-slate-500">{ordinal(payment.number)} payment · Greenlite</p>
          <GreenliteAmount payment={payment} />
          <p className="text-xs text-slate-500">{formatDateTime(payment.createdAt)}</p>
        </div>
        <div>
          <p className="text-slate-500">Received in bank</p>
          <p className="font-semibold text-slate-900">{formatMoney(payment.receivedAmount)}</p>
          <p className="text-xs text-slate-500">{formatDate(payment.receivedDate)}</p>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 text-sm font-semibold text-slate-800 has-checked:border-emerald-300 has-checked:bg-emerald-50">
        <input
          type="checkbox"
          name="commissionPaid"
          checked={form.values.commissionPaid}
          onChange={handleCommissionInput}
          className="size-4 accent-emerald-600"
        />
        Commission has been paid to us
      </label>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField
          label="Commission %"
          name="commissionPercent"
          type="number"
          inputMode="decimal"
          min="0"
          max="100"
          step="0.01"
          placeholder="e.g. 20"
          value={form.values.commissionPercent}
          onChange={handleCommissionInput}
          error={form.errors.commissionPercent}
        />
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-slate-700">{form.values.commissionPaid ? 'Calculated' : 'Commission due'}</span>
          <div
            className={cn(
              'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm ring-1 ring-inset',
              calculated === null ? 'bg-slate-50 text-slate-400 ring-slate-200' : 'bg-amber-50 font-semibold text-amber-800 ring-amber-200',
            )}
          >
            <Calculator className="size-4 shrink-0" aria-hidden="true" />
            {calculated === null
              ? received === null
                ? 'No bank amount yet'
                : 'Enter commission %'
              : `${formatMoney(calculated)}`}
          </div>
        </div>
      </div>

      {form.values.commissionPaid && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Commission amount"
            name="commissionAmount"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            required
            value={form.values.commissionAmount}
            onChange={form.handleChange}
            error={form.errors.commissionAmount}
            className={isCalculated ? '[&_input]:bg-emerald-50 [&_input]:font-semibold [&_input]:text-emerald-900' : undefined}
            hint={isCalculated ? `${form.values.commissionPercent}% of ${formatMoney(received)}` : undefined}
          />
          <FormField
            label="Paid on"
            name="commissionPaidDate"
            type="date"
            value={form.values.commissionPaidDate}
            onChange={form.handleChange}
            error={form.errors.commissionPaidDate}
          />
        </div>
      )}

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel="Save commission" />
    </form>
  );
}
