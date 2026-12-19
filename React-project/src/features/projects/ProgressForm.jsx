/**
 * Set a project's new totals. Each save becomes a new numbered row in the
 * project's history, showing how much it added.
 * Trainers can only raise the numbers; the server enforces the same rule.
 */
import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import MoneyInput from '../../components/ui/MoneyInput';
import { useExchangeRate } from '../../hooks/useExchangeRate';
import { useForm } from '../../hooks/useForm';
import { formatChange, formatCurrency, formatNumber, ordinal } from '../../utils/format';
import { amountFormValues, switchCurrency, totalIn } from './projectAmount';

function Preview({ label, value }) {
  return (
    <div className="rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200/70">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="font-semibold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

export default function ProgressForm({ project, increaseOnly, onSubmit, onCancel }) {
  const rate = useExchangeRate()?.usdInr;
  const form = useForm(
    {
      tasksCompleted: project.tasksCompleted,
      tasksPaid: project.tasksPaid,
      ...amountFormValues(project),
    },
    onSubmit,
  );

  const { amountCurrency } = form.values;
  const currentAmount = totalIn(project, amountCurrency);
  const nextEntry = (project.history?.length ?? 0) + 1;

  const count = (name, current) => ({
    name,
    type: 'number',
    step: '1',
    min: increaseOnly ? current : 0,
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
    hint: `Currently ${formatNumber(current)}`,
  });

  const diff = (value, current) => (value === '' || current === null ? null : Number(value) - Number(current));
  const money = (value) => formatCurrency(value, amountCurrency);
  const unpaid = Math.max(0, Number(form.values.tasksCompleted) - Number(form.values.tasksPaid));

  return (
    <form className="grid grid-cols-1 gap-4" onSubmit={form.handleSubmit} noValidate>
      {increaseOnly && (
        <Alert type="info">
          You can only increase these numbers. To lower a number, please contact the admin.
        </Alert>
      )}
      <Alert>{form.formError}</Alert>

      <FormField label="Total completed tasks" {...count('tasksCompleted', project.tasksCompleted)} />
      <FormField label="Total paid tasks" {...count('tasksPaid', project.tasksPaid)} />
      <MoneyInput
        label="Total paid amount"
        name="amountReceived"
        currencyName="amountCurrency"
        amount={form.values.amountReceived}
        currency={amountCurrency}
        rate={rate}
        min={increaseOnly && currentAmount !== null ? String(currentAmount) : '0'}
        onChange={form.handleChange}
        onCurrencyChange={(currency) => switchCurrency(form, project, currency, rate)}
        error={form.errors.amountReceived}
        hint={`Currently ${currentAmount === null ? '—' : money(currentAmount)}`}
      />

      <div className="rounded-xl bg-slate-50 p-3">
        <p className="mb-2 text-xs font-semibold text-slate-600">This will be saved as the {ordinal(nextEntry)} entry</p>
        <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          <Preview label="Tasks added" value={formatChange(diff(form.values.tasksCompleted, project.tasksCompleted))} />
          <Preview label="Paid tasks added" value={formatChange(diff(form.values.tasksPaid, project.tasksPaid))} />
          <Preview label="Unpaid tasks" value={formatNumber(unpaid)} />
          <Preview label="Amount added" value={formatChange(diff(form.values.amountReceived, currentAmount), money)} />
        </div>
      </div>

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel="Save entry" />
    </form>
  );
}
