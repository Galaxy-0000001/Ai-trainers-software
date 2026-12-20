/** Add or edit one Greenlite payment: Greenlite amount -> bank -> commission. */
import { useState } from 'react';
import { Calculator } from 'lucide-react';
import AffixInput from '../../components/ui/AffixInput';
import Alert from '../../components/ui/Alert';
import UsdInrFields from '../../components/ui/UsdInrFields';
import Badge from '../../components/ui/Badge';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { cn } from '../../utils/cn';
import { formatMoney, ordinal } from '../../utils/format';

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
    weekStartDate: payment?.weekStartDate ?? '',
    weekEndDate: payment?.weekEndDate ?? '',
    approvedDate: payment?.approvedDate ?? '',
    approvedAmountUsd: payment?.approvedAmountUsd ?? '',
    approvedExchangeRate: payment?.approvedExchangeRate ?? '',
    approvedAmount: payment?.approvedAmount ?? '',
    approvedTasks: payment?.approvedTasks ?? '',
    attachmentData: '',
    receivedAmount: payment?.receivedAmount ?? '',
    receivedDate: payment?.receivedDate ?? '',
    commissionPaid: payment?.commissionPaid ? 'yes' : 'no',
    commissionPercent: payment?.commissionPercent ?? '',
    commissionAmount: payment?.commissionAmount ?? '',
    commissionPaidDate: payment?.commissionPaidDate ?? '',
    notes: payment?.notes ?? '',
  };
}

function Step({ number, title, columns = 1, className, adminOnly = false, children }) {
  return (
    <fieldset className={cn('rounded-xl border border-slate-200 px-4 pt-1 pb-4', adminOnly && 'bg-slate-50', className)}>
      <legend className="flex items-center gap-2 px-1 text-sm font-semibold text-slate-900">
        <span className="grid size-5 place-items-center rounded-full bg-indigo-600 text-[11px] text-white">{number}</span>
        {title}
        {adminOnly && <span className="text-xs font-normal text-slate-500">· filled in by admin</span>}
      </legend>
      <div className={cn('grid grid-cols-1 gap-3', columns === 2 && 'sm:grid-cols-2', columns === 3 && 'sm:grid-cols-3', columns === 4 && 'sm:grid-cols-4')}>
        {children}
      </div>
    </fieldset>
  );
}

function formatWeekDate(value) {
  const date = new Date(`${value}T00:00:00`);
  const day = date.getDate();
  const lastTwoDigits = day % 100;
  const suffix = lastTwoDigits >= 11 && lastTwoDigits <= 13 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[day % 10] ?? 'th';
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  return `${month} ${day}${suffix}, ${date.getFullYear()}`;
}

/** number: which payment this is for the trainer (1 = first). */
export default function PaymentForm({ payment, number, onSubmit, onCancel, canEditFinancials = true }) {
  const [attachmentLoading, setAttachmentLoading] = useState(false);
  const [attachmentError, setAttachmentError] = useState('');
  const form = useForm(toFormValues(payment), (values) =>
    onSubmit({ ...values, commissionPaid: values.commissionPaid === 'yes' }),
  );

  const field = (name, disabled = false) => ({
    name,
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
    disabled,
  });

  const commissionPaid = form.values.commissionPaid === 'yes';
  const commissionOf = (values) =>
    values.receivedAmount === '' || values.commissionPercent === ''
      ? null
      : Math.round(((Number(values.receivedAmount) * Number(values.commissionPercent)) / 100) * 100) / 100;

  function handleCommissionInput(event) {
    form.handleChange(event);
    const next = { ...form.values, [event.target.name]: event.target.value };
    const commission = commissionOf(next);
    if (next.commissionPaid === 'yes' && commission !== null && Number.isFinite(commission)) {
      form.setValue('commissionAmount', String(commission));
    }
  }

  const commissionField = (name, disabled = false) => ({ ...field(name, disabled), onChange: handleCommissionInput });
  const calculatedCommission = commissionOf(form.values);
  const commissionIsCalculated =
    calculatedCommission !== null && Number(form.values.commissionAmount) === calculatedCommission && form.values.commissionAmount !== '';
  // Sections 2-4 are filled in by admins only, both when adding and when editing.
  const financialFieldsLocked = !canEditFinancials;

  function handleAttachmentChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      form.setValue('attachmentData', '');
      setAttachmentError('Choose a JPEG, PNG, GIF or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      form.setValue('attachmentData', '');
      setAttachmentError('Image must be 5 MB or smaller.');
      return;
    }

    setAttachmentError('');
    setAttachmentLoading(true);
    const reader = new FileReader();
    reader.onload = () => {
      form.setValue('attachmentData', String(reader.result));
      setAttachmentLoading(false);
    };
    reader.onerror = () => {
      setAttachmentError('Could not read the selected image.');
      setAttachmentLoading(false);
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(event) {
    if (attachmentLoading) {
      event.preventDefault();
      return;
    }
    form.handleSubmit(event);
  }

  return (
    <form className="grid grid-cols-1 gap-4" onSubmit={handleSubmit} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-indigo-50/70 px-3 py-1.5 text-sm">
        <span className="font-semibold text-indigo-900">
          {form.values.weekStartDate && form.values.weekEndDate
            ? `Week of ${formatWeekDate(form.values.weekStartDate)} - ${formatWeekDate(form.values.weekEndDate)}`
            : 'Week covered'}
        </span>
        <Badge tone="indigo">{ordinal(number)} payment</Badge>
      </div>

      <Alert>{form.formError}</Alert>

      <Step number={1} title="Week covered" columns={2}>
        <FormField label="Week start date" type="date" {...field('weekStartDate')} />
        <FormField label="Week end date" type="date" {...field('weekEndDate')} />
        <FormField label="Approved date" type="date" {...field('approvedDate')} />
        <UsdInrFields
          form={form}
          names={{ usd: 'approvedAmountUsd', price: 'approvedExchangeRate', inr: 'approvedAmount' }}
          labels={{ usd: 'Approved amount (USD)', inr: 'Approved amount (INR)' }}
        />
        <FormField label="Total approved tasks" type="number" inputMode="numeric" min="0" step="1" {...field('approvedTasks')} />
        <FormField
          label="Attach one image"
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          name="paymentImage"
          onChange={handleAttachmentChange}
          error={attachmentError}
          hint={payment?.hasAttachment ? 'An existing image remains unless replaced.' : 'JPEG, PNG, GIF or WebP · up to 5 MB'}
        />
        {form.values.attachmentData && (
          <img src={form.values.attachmentData} alt="Payment attachment preview" className="max-h-48 max-w-full rounded-lg object-contain" />
        )}
      </Step>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Step number={2} title="Withdrawn from Greenlite" adminOnly={financialFieldsLocked}>
          <UsdInrFields
            form={form}
            names={{ usd: 'withdrawalAmountUsd', price: 'dollarPrice', inr: 'withdrawalAmountInr' }}
            required={!financialFieldsLocked}
            disabled={financialFieldsLocked}
          />
          <FormField label="Paid tasks" type="number" inputMode="numeric" min="0" step="1" {...field('tasksPaid', financialFieldsLocked)} />
        </Step>

        <Step number={3} title="Received in bank" adminOnly={financialFieldsLocked}>
          <AffixInput label="Amount received" prefix="₹" placeholder="0.00" step="0.01" {...commissionField('receivedAmount', financialFieldsLocked)} />
          <FormField label="Received date" type="date" {...field('receivedDate', financialFieldsLocked)} />
        </Step>
      </div>

      <Step number={4} title="Commission & notes" columns={4} adminOnly={financialFieldsLocked}>
        <FormField label="Commission paid?" as="select" options={YES_NO} {...commissionField('commissionPaid', financialFieldsLocked)} />
        <AffixInput label="Commission %" prefix="%" placeholder="e.g. 20" step="0.01" max="100" {...commissionField('commissionPercent', financialFieldsLocked)} />
        {commissionPaid && (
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
              {...field('commissionAmount', financialFieldsLocked)}
            />
            <FormField label="Paid on" type="date" {...field('commissionPaidDate', financialFieldsLocked)} />
          </>
        )}
        <FormField label="Notes" className="sm:col-span-4" {...field('notes', financialFieldsLocked)} />
      </Step>

      <FormActions onCancel={onCancel} submitting={form.submitting || attachmentLoading} submitLabel="Save payment" />
    </form>
  );
}
