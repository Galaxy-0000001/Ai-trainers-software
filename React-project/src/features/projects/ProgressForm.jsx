/**
 * Update tasks and amount on a project.
 * Trainers can only raise the numbers; the server enforces the same rule.
 */
import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { formatMoney, formatNumber } from '../../utils/format';

export default function ProgressForm({ project, increaseOnly, onSubmit, onCancel }) {
  const form = useForm(
    {
      tasksCompleted: project.tasksCompleted,
      tasksPaid: project.tasksPaid,
      amountReceived: project.amountReceived,
    },
    onSubmit,
  );

  const field = (name, current, format) => ({
    name,
    type: 'number',
    min: increaseOnly ? current : 0,
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
    hint: `Currently ${format(current)}`,
  });

  return (
    <form className="grid grid-cols-1 gap-4" onSubmit={form.handleSubmit} noValidate>
      {increaseOnly && (
        <Alert type="info">
          You can only increase these numbers. To lower a number, please contact the admin.
        </Alert>
      )}
      <Alert>{form.formError}</Alert>

      <FormField label="Tasks completed" step="1" {...field('tasksCompleted', project.tasksCompleted, formatNumber)} />
      <FormField label="Paid tasks" step="1" {...field('tasksPaid', project.tasksPaid, formatNumber)} />
      <FormField label="Amount received" step="0.01" {...field('amountReceived', project.amountReceived, formatMoney)} />

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel="Update" />
    </form>
  );
}
