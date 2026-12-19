/**
 * Add a week to a project, or (admin) correct an existing week.
 * Every number is for THAT week only; the project totals are the sum of all weeks.
 * Amount: USD × dollar price fills INR, the same as the payment form.
 */
import { CalendarClock, CalendarRange } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import Badge from '../../components/ui/Badge';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import UsdInrFields from '../../components/ui/UsdInrFields';
import { useForm } from '../../hooks/useForm';
import { formatDateTime, ordinal } from '../../utils/format';

function weekValues(week) {
  return {
    tasksCompleted: week?.tasksCompleted ?? '',
    tasksPaid: week?.tasksPaid ?? '',
    amountUsd: week?.amountUsd ?? '',
    dollarPrice: week?.exchangeRate ?? '', // only used to fill the INR amount
    amountInr: week?.amountInr ?? '',
  };
}

/** week: the week being edited, or nothing to add the next week. */
export default function WeekForm({ project, week, onSubmit, onCancel }) {
  const number = week ? week.number : project.history.length + 1;
  const form = useForm(weekValues(week), onSubmit);

  const field = (name) => ({
    name,
    type: 'number',
    inputMode: 'numeric',
    min: '0',
    step: '1',
    placeholder: '0',
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
  });

  return (
    <form className="grid grid-cols-1 gap-4" onSubmit={form.handleSubmit} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-indigo-50/70 px-3 py-1.5 text-sm">
        <Badge tone={number === 1 ? 'violet' : 'indigo'} icon={CalendarRange}>
          {ordinal(number)} week
        </Badge>
        <span className="flex items-center gap-1.5 text-xs text-slate-600">
          <CalendarClock className="size-3.5" aria-hidden="true" />
          {week ? `${formatDateTime(week.createdAt)} · by ${week.updatedBy}` : 'Date & time are recorded when you save'}
        </span>
      </div>

      <Alert>{form.formError}</Alert>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Tasks completed this week" {...field('tasksCompleted')} />
        <FormField label="Tasks paid this week" {...field('tasksPaid')} />
      </div>

      <UsdInrFields
        form={form}
        names={{ usd: 'amountUsd', price: 'dollarPrice', inr: 'amountInr' }}
        labels={{ usd: 'Amount paid in USD', inr: 'Amount paid in INR' }}
      />

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel={week ? 'Save week' : `Save ${ordinal(number)} week`} />
    </form>
  );
}
