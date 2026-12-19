/** Set or change whether commission was paid on one payment, and how much. */
import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { formatDate, formatDateTime, formatMoney, ordinal, today } from '../../utils/format';
import GreenliteAmount from './GreenliteAmount';

export default function CommissionForm({ payment, onSubmit, onCancel }) {
  const form = useForm(
    {
      commissionPaid: payment.commissionPaid,
      commissionAmount: payment.commissionAmount ?? '',
      commissionPaidDate: payment.commissionPaidDate ?? today(),
    },
    onSubmit,
  );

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
          onChange={form.handleChange}
          className="size-4 accent-emerald-600"
        />
        Commission has been paid to us
      </label>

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
