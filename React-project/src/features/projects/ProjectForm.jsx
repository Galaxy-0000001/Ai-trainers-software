/** Admin: add or edit a project with all its fields. Saving new numbers adds a history row. */
import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import MoneyInput from '../../components/ui/MoneyInput';
import { useExchangeRate } from '../../hooks/useExchangeRate';
import { useForm } from '../../hooks/useForm';
import { PLATFORMS, PROJECT_STATUSES } from '../../utils/constants';
import { amountFormValues, switchCurrency } from './projectAmount';

const PLATFORM_OPTIONS = [{ value: '', label: '— Not set —' }, ...PLATFORMS];

function toFormValues(project) {
  return {
    projectName: project?.projectName ?? '',
    platform: project?.platform ?? '',
    status: project?.status ?? 'active',
    startedOn: project?.startedOn ?? '',
    tasksCompleted: project?.tasksCompleted ?? 0,
    tasksPaid: project?.tasksPaid ?? 0,
    ...amountFormValues(project),
    notes: project?.notes ?? '',
  };
}

export default function ProjectForm({ project, onSubmit, onCancel }) {
  const rate = useExchangeRate()?.usdInr;
  const form = useForm(toFormValues(project), onSubmit);

  const field = (name) => ({
    name,
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
  });

  return (
    <form className="grid grid-cols-1 gap-4" onSubmit={form.handleSubmit} noValidate>
      <Alert>{form.formError}</Alert>

      <FormField label="Project name" required {...field('projectName')} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField label="Platform" as="select" options={PLATFORM_OPTIONS} {...field('platform')} />
        <FormField label="Status" as="select" options={PROJECT_STATUSES} {...field('status')} />
        <FormField label="Started on" type="date" {...field('startedOn')} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Total completed tasks" type="number" min="0" step="1" {...field('tasksCompleted')} />
        <FormField label="Total paid tasks" type="number" min="0" step="1" {...field('tasksPaid')} />
      </div>
      <MoneyInput
        label="Total paid amount"
        name="amountReceived"
        currencyName="amountCurrency"
        amount={form.values.amountReceived}
        currency={form.values.amountCurrency}
        rate={rate}
        onChange={form.handleChange}
        onCurrencyChange={(currency) => switchCurrency(form, project, currency, rate)}
        error={form.errors.amountReceived}
      />
      <FormField label="Notes" {...field('notes')} />

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel="Save project" />
    </form>
  );
}
