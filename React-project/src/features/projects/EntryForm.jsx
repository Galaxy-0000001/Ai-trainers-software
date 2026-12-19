/** Admin: correct one entry in a project's history. It keeps the rate it was saved with. */
import { CalendarClock } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import Badge from '../../components/ui/Badge';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import MoneyInput from '../../components/ui/MoneyInput';
import { convert, useExchangeRate } from '../../hooks/useExchangeRate';
import { useForm } from '../../hooks/useForm';
import { formatDateTime, formatNumber, ordinal } from '../../utils/format';

export default function EntryForm({ entry, isLatest, onSubmit, onCancel }) {
  const liveRate = useExchangeRate()?.usdInr;
  const rate = entry.exchangeRate ?? liveRate;
  const usd = entry.amountCurrency === 'USD' && entry.amountUsd !== null;

  const form = useForm(
    {
      tasksCompleted: entry.tasksCompleted,
      tasksPaid: entry.tasksPaid,
      amountReceived: usd ? entry.amountUsd : entry.amountInr,
      amountCurrency: usd ? 'USD' : 'INR',
    },
    onSubmit,
  );

  function switchCurrency(next) {
    const { amountReceived, amountCurrency } = form.values;
    if (next === amountCurrency) return;
    const stored = next === 'USD' ? entry.amountUsd : entry.amountInr;
    const converted = convert(amountReceived, amountCurrency, rate);
    form.setValue('amountCurrency', next);
    form.setValue('amountReceived', stored ?? (converted === null ? amountReceived : Math.round(converted * 100) / 100));
  }

  const field = (name) => ({
    name,
    type: 'number',
    min: '0',
    step: '1',
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
  });

  const unpaid = Math.max(0, Number(form.values.tasksCompleted) - Number(form.values.tasksPaid));

  return (
    <form className="grid grid-cols-1 gap-4" onSubmit={form.handleSubmit} noValidate>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-indigo-50/70 px-4 py-3 text-sm">
        <Badge tone={entry.number === 1 ? 'violet' : 'indigo'} size="lg">
          {ordinal(entry.number)} entry
        </Badge>
        <span className="flex items-center gap-1.5 text-slate-600">
          <CalendarClock className="size-4" aria-hidden="true" />
          {formatDateTime(entry.createdAt)} · by {entry.updatedBy}
        </span>
      </div>

      <Alert type="info">
        Enter the totals as they were at this entry.
        {isLatest ? ' This is the newest entry, so the project totals will change too.' : ' The changes shown on the entries around it are recalculated.'}
      </Alert>
      <Alert>{form.formError}</Alert>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Total completed tasks" {...field('tasksCompleted')} />
        <FormField label="Total paid tasks" {...field('tasksPaid')} hint={`Unpaid: ${formatNumber(unpaid)}`} />
      </div>
      <MoneyInput
        label="Total paid amount"
        name="amountReceived"
        currencyName="amountCurrency"
        amount={form.values.amountReceived}
        currency={form.values.amountCurrency}
        rate={rate}
        onChange={form.handleChange}
        onCurrencyChange={switchCurrency}
        error={form.errors.amountReceived}
      />

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel="Save entry" />
    </form>
  );
}
