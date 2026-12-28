/** Add or edit one Greenlite payment: Greenlite amount -> bank -> commission. */
import { useEffect, useRef, useState } from 'react';
import { Calculator, ImagePlus, Trash2, Upload } from 'lucide-react';
import AffixInput from '../../components/ui/AffixInput';
import Alert from '../../components/ui/Alert';
import UsdInrFields from '../../components/ui/UsdInrFields';
import Badge from '../../components/ui/Badge';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { cn } from '../../utils/cn';
import { formatMoney, ordinal, today } from '../../utils/format';
import { paymentsApi } from '../../api/paymentsApi';
import { getWorkStatusLabel, getWorkStatusTone, WORK_STATUSES } from './workStatus';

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
    workStatus: payment?.workStatus ?? 'work_done',
    weekStartDate: payment?.weekStartDate ?? '',
    weekEndDate: payment?.weekEndDate ?? '',
    approvedDate: payment?.approvedDate ?? '',
    approvedAmountUsd: payment?.approvedAmountUsd ?? '',
    approvedExchangeRate: payment?.approvedExchangeRate ?? '',
    approvedAmount: payment?.approvedAmount ?? '',
    approvedTasks: payment?.approvedTasks ?? '',
    attachmentData: '',
    removeAttachment: false,
    receivedAmount: payment?.receivedAmount ?? '',
    receivedDate: payment?.receivedDate ?? '',
    commissionPaid: payment?.commissionPaid ? 'yes' : 'no',
    commissionPercent: payment?.commissionPercent ?? '',
    commissionAmount: payment?.commissionAmount ?? '',
    commissionPaidDate: payment?.commissionPaidDate ?? today(),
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
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);
  const form = useForm(toFormValues(payment), (values) =>
    onSubmit({ ...values, commissionPaid: values.commissionPaid === 'yes' }),
  );

  useEffect(() => {
    if (!payment?.id || payment.hasAttachment === false) return undefined;
    let active = true;
    paymentsApi
      .getAttachment(Number(payment.trainerId), payment.id)
      .then(({ dataUrl }) => {
        if (active) {
          form.setValue('attachmentData', dataUrl);
          form.setValue('removeAttachment', false);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [payment?.id]); // Load the existing image once for edit preview

  const field = (name, disabled = false) => ({
    name,
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
    disabled,
  });

  const commissionPaid = form.values.commissionPaid === 'yes';
  const workCompleted = form.values.workStatus === 'work_done';
  const workStatusOptions = payment?.workStatus === 'this_week'
    ? [{ value: 'this_week', label: 'This Week' }, ...WORK_STATUSES]
    : WORK_STATUSES;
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

  function processAttachment(file) {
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
      form.setValue('removeAttachment', false);
      setAttachmentLoading(false);
    };
    reader.onerror = () => {
      setAttachmentError('Could not read the selected image.');
      setAttachmentLoading(false);
    };
    reader.readAsDataURL(file);
  }

  function handleAttachmentChange(event) {
    processAttachment(event.target.files?.[0]);
  }

  function handleAttachmentDrop(event) {
    event.preventDefault();
    setDragging(false);
    processAttachment(event.dataTransfer?.files?.[0]);
  }

  function handleAttachmentPaste(event) {
    const items = event.clipboardData?.items;
    if (!items) return;
    const imageItem = Array.from(items).find((item) => item.type?.startsWith('image/'));
    if (!imageItem) return;
    event.preventDefault();
    processAttachment(imageItem.getAsFile());
  }

  function handleSubmit(event) {
    if (attachmentLoading) {
      event.preventDefault();
      return;
    }
    form.handleSubmit(event);
  }

  return (
    <form className="grid grid-cols-1 gap-4" onSubmit={handleSubmit} onPaste={handleAttachmentPaste} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-indigo-50/70 px-3 py-1.5 text-sm">
        <span className="font-semibold text-indigo-900">
          {form.values.weekStartDate && form.values.weekEndDate
            ? `Week of ${formatWeekDate(form.values.weekStartDate)} - ${formatWeekDate(form.values.weekEndDate)}`
            : 'Week covered'}
        </span>
        <div className="flex items-center gap-2">
          <Badge tone={getWorkStatusTone(form.values.workStatus)}>{getWorkStatusLabel(form.values.workStatus)}</Badge>
          <Badge tone="indigo">{ordinal(number)} payment</Badge>
        </div>
      </div>

      <Alert>{form.formError}</Alert>

      <Step number={1} title="Week covered" columns={2}>
        <FormField label="Weekly work status" as="select" options={workStatusOptions} labelClassName="text-xs" className="sm:col-span-2" {...field('workStatus')} />
        <FormField label="Week start date" type="date" {...field('weekStartDate')} />
        <FormField label="Week end date" type="date" {...field('weekEndDate')} />
        <FormField label="Approved date" type="date" {...field('approvedDate')} />
        <UsdInrFields
          form={form}
          names={{ usd: 'approvedAmountUsd', price: 'approvedExchangeRate', inr: 'approvedAmount' }}
          labels={{ usd: 'Approved amount (USD)', inr: 'Approved amount (INR)' }}
        />
        <FormField label="Total approved tasks" type="number" inputMode="numeric" min="0" step="1" {...field('approvedTasks')} />
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Attach one image</span>
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') fileInputRef.current?.click();
            }}
            onDragEnter={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
            }}
            onDrop={handleAttachmentDrop}
            className={cn(
              'flex min-h-36 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition',
              dragging
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/40',
            )}
          >
            {form.values.attachmentData ? (
              <img
                src={form.values.attachmentData}
                alt="Payment attachment preview"
                className="max-h-64 max-w-full rounded-lg object-contain"
              />
            ) : (
              <>
                <span className="grid size-10 place-items-center rounded-full bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
                  {attachmentLoading ? <Upload className="size-5 animate-pulse" /> : <ImagePlus className="size-5" />}
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  Drop an image here or click to browse
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  You can also paste an image with Ctrl+V or Command+V
                </p>
                <p className="mt-1 text-xs text-slate-400">JPEG, PNG, GIF or WebP · up to 5 MB</p>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            onChange={handleAttachmentChange}
            className="hidden"
          />
          {form.values.attachmentData && (
            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
                onClick={() => fileInputRef.current?.click()}
              >
                Replace image
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                onClick={() => {
                  form.setValue('attachmentData', '');
                  form.setValue('removeAttachment', true);
                  setAttachmentError('');
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
          )}
          {attachmentError && <p className="mt-1.5 text-xs font-medium text-rose-600">{attachmentError}</p>}
          {attachmentLoading && <p className="mt-1.5 text-xs text-slate-500">Loading image…</p>}
        </div>
      </Step>

      <Step number={2} title="Received in bank" columns={2} adminOnly={financialFieldsLocked}>
        <AffixInput label="Amount received" prefix="₹" placeholder="0.00" step="0.01" {...commissionField('receivedAmount', financialFieldsLocked)} />
        <FormField label="Received date" type="date" {...field('receivedDate', financialFieldsLocked)} />
      </Step>

      <Step number={3} title="Commission & notes" columns={4} adminOnly={financialFieldsLocked}>
        <FormField label="Commission paid?" as="select" options={YES_NO} {...commissionField('commissionPaid', financialFieldsLocked)} />
        <AffixInput label="Commission %" prefix="%" placeholder="e.g. 20" step="0.01" max="100" {...commissionField('commissionPercent', financialFieldsLocked)} />
        {commissionPaid && (
          <>
            <AffixInput
              label="Commission amount"
              prefix="₹"
              required={workCompleted}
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
