import { KeyRound } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import { Card } from '../../components/ui/Card';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';

export default function AccountUpdateForm({ trainer, onSubmit, onCancel }) {
  const form = useForm({
    linkedinId: trainer.linkedinId ?? '',
    greenlite: {
      email: trainer.greenlite?.email ?? '',
      password: '',
    },
    hirepower: {
      email: trainer.hirepower?.email ?? '',
      password: '',
    },
  }, onSubmit);

  const field = (name) => ({
    name,
    value: form.valueOf(name),
    onChange: form.handleChange,
    error: form.errors[name],
  });

  return (
    <form onSubmit={form.handleSubmit} noValidate>
      <Card>
        {form.formError && (
          <div className="mb-6">
            <Alert>{form.formError}</Alert>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 border-b border-slate-100 pb-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <KeyRound className="size-4 text-indigo-500" aria-hidden="true" />
              Greenlite account
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Enter a new password to replace the current password. Leave it empty to keep it unchanged.
            </p>
          </div>
          <FormField label="Greenlite email" type="email" disabled {...field('greenlite.email')} />
          <FormField
            label="Greenlite password"
            type="password"
            autoComplete="new-password"
            hint="Leave empty to keep the current password"
            {...field('greenlite.password')}
          />
        </div>

        {trainer.hirepower && (
          <div className="grid grid-cols-1 gap-4 border-b border-slate-100 py-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <h3 className="text-sm font-semibold text-slate-900">Hirepower account</h3>
            </div>
            <FormField label="Hirepower email" type="email" disabled {...field('hirepower.email')} />
            <FormField
              label="Hirepower password"
              type="password"
              autoComplete="new-password"
              hint="Leave empty to keep the current password"
              {...field('hirepower.password')}
            />
          </div>
        )}

        <div className="pt-6">
          <FormField
            label="LinkedIn ID"
            placeholder="linkedin.com/in/name"
            hint="You can update this separately from your platform accounts."
            {...field('linkedinId')}
          />
        </div>
      </Card>

      <div className="mt-4">
        <FormActions
          onCancel={onCancel}
          submitting={form.submitting}
          submitLabel="Update account"
        />
      </div>
    </form>
  );
}
