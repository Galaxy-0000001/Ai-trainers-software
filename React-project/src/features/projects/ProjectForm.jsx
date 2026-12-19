/**
 * Add a project (optionally with its 1st week's numbers), or (admin) edit its details.
 * Numbers of an existing project are changed through its weeks, not here.
 */
import { CalendarRange } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import UsdInrFields from '../../components/ui/UsdInrFields';
import { useForm } from '../../hooks/useForm';
import { PLATFORMS, PROJECT_STATUSES } from '../../utils/constants';

const PLATFORM_OPTIONS = [{ value: '', label: '— Not set —' }, ...PLATFORMS];

function toFormValues(project) {
  return {
    projectName: project?.projectName ?? '',
    platform: project?.platform ?? '',
    status: project?.status ?? 'active',
    startedOn: project?.startedOn ?? '',
    notes: project?.notes ?? '',
    ...(project ? {} : { tasksCompleted: '', tasksPaid: '', amountUsd: '', dollarPrice: '', amountInr: '' }),
  };
}

export default function ProjectForm({ project, onSubmit, onCancel }) {
  const isNew = !project;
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
      <FormField label="Notes" {...field('notes')} />

      {isNew ? (
        <fieldset className="rounded-xl border border-slate-200 px-4 pt-1 pb-4">
          <legend className="flex items-center gap-2 px-1 text-sm font-semibold text-slate-900">
            <CalendarRange className="size-4 text-indigo-600" aria-hidden="true" /> 1st week <span className="font-normal text-slate-500">(optional)</span>
          </legend>
          <div className="grid grid-cols-1 gap-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField label="Tasks completed this week" type="number" min="0" step="1" placeholder="0" {...field('tasksCompleted')} />
              <FormField label="Tasks paid this week" type="number" min="0" step="1" placeholder="0" {...field('tasksPaid')} />
            </div>
            <UsdInrFields
              form={form}
              names={{ usd: 'amountUsd', price: 'dollarPrice', inr: 'amountInr' }}
              labels={{ usd: 'Amount paid in USD', inr: 'Amount paid in INR' }}
            />
          </div>
        </fieldset>
      ) : (
        <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
          Tasks and amounts are changed in the project's weeks: add a week, or edit a week from its row.
        </p>
      )}

      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel="Save project" />
    </form>
  );
}
