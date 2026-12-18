/** Admin: add or edit a project with all its fields. */
import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { PLATFORMS, PROJECT_STATUSES } from '../../utils/constants';

const PLATFORM_OPTIONS = [{ value: '', label: '— Not set —' }, ...PLATFORMS];

function toFormValues(project) {
  return {
    projectName: project?.projectName ?? '',
    platform: project?.platform ?? '',
    status: project?.status ?? 'active',
    startedOn: project?.startedOn ?? '',
    tasksCompleted: project?.tasksCompleted ?? 0,
    tasksPaid: project?.tasksPaid ?? 0,
    amountReceived: project?.amountReceived ?? 0,
    notes: project?.notes ?? '',
  };
}

export default function ProjectForm({ project, onSubmit, onCancel }) {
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField label="Tasks completed" type="number" min="0" step="1" {...field('tasksCompleted')} />
        <FormField label="Paid tasks" type="number" min="0" step="1" {...field('tasksPaid')} />
        <FormField label="Amount received" type="number" min="0" step="0.01" {...field('amountReceived')} />
      </div>
      <FormField label="Notes" {...field('notes')} />

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel="Save project" />
    </form>
  );
}
