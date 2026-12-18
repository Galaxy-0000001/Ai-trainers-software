/** Add or edit one Greenlite payment: withdrawal -> bank -> commission. */
import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { today } from '../../utils/format';

const YES_NO = [
  { value: 'no', label: 'No' },
  { value: 'yes', label: 'Yes' },
];

function toFormValues(payment) {
  return {
    withdrawalAmount: payment?.withdrawalAmount ?? '',
    withdrawalDate: payment?.withdrawalDate ?? today(),
    receivedAmount: payment?.receivedAmount ?? '',
    receivedDate: payment?.receivedDate ?? '',
    commissionPaid: payment?.commissionPaid ? 'yes' : 'no',
    commissionAmount: payment?.commissionAmount ?? '',
    commissionPaidDate: payment?.commissionPaidDate ?? '',
    notes: payment?.notes ?? '',
  };
}

function Step({ number, title, children }) {
  return (
    <fieldset className="rounded-xl border border-slate-200 p-4">
      <legend className="flex items-center gap-2 px-1 text-sm font-semibold text-slate-900">
        <span className="grid size-5 place-items-center rounded-full bg-indigo-600 text-[11px] text-white">{number}</span>
        {title}
      </legend>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export default function PaymentForm({ payment, onSubmit, onCancel }) {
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
    <form className="grid grid-cols-1 gap-5" onSubmit={form.handleSubmit} noValidate>
      <Alert>{form.formError}</Alert>

      <Step number={1} title="Withdrawn from Greenlite">
        <FormField label="Amount withdrawn" type="number" inputMode="decimal" min="0" step="0.01" required {...field('withdrawalAmount')} />
        <FormField label="Withdrawal date" type="date" required {...field('withdrawalDate')} />
      </Step>

      <Step number={2} title="Received in bank">
        <FormField label="Amount received" type="number" inputMode="decimal" min="0" step="0.01" {...field('receivedAmount')} />
        <FormField label="Received date" type="date" {...field('receivedDate')} />
      </Step>

      <Step number={3} title="Commission">
        <FormField label="Commission paid to us?" as="select" options={YES_NO} {...field('commissionPaid')} />
        <div className="hidden sm:block" />
        {commissionPaid && (
          <>
            <FormField label="Commission amount" type="number" inputMode="decimal" min="0" step="0.01" required {...field('commissionAmount')} />
            <FormField label="Commission paid on" type="date" {...field('commissionPaidDate')} />
          </>
        )}
      </Step>

      <FormField label="Notes" {...field('notes')} />

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel="Save payment" />
    </form>
  );
}
