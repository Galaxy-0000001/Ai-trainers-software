/** Add or edit a lead: contact details, onboarding status, and a password so the lead can log in. */
import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { LEAD_STATUSES } from '../../utils/constants';

const STATUS_OPTIONS = [{ value: '', label: '— Not set —' }, ...LEAD_STATUSES];

export default function LeadForm({ lead, onSubmit, onCancel }) {
  const form = useForm(
    {
      name: lead?.name ?? '',
      email: lead?.email ?? '',
      phone: lead?.phone ?? '',
      linkedinId: lead?.linkedinId ?? '',
      referralName: lead?.referralName ?? '',
      status: lead?.status ?? 'invited',
      password: '',
    },
    onSubmit,
  );

  const field = (name) => ({
    name,
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
  });

  const passwordHint = lead?.canLogin
    ? 'Leave empty to keep the current password'
    : 'Set a password so the lead can log in (choose "Lead" on the login page)';

  return (
    <form className="grid grid-cols-1 gap-4" onSubmit={form.handleSubmit} noValidate>
      <Alert>{form.formError}</Alert>
      <FormField label="Name" required autoFocus {...field('name')} />
      <FormField label="Email ID" type="email" required hint="The lead logs in with this email" {...field('email')} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Phone no." type="tel" {...field('phone')} />
        <FormField label="LinkedIn ID" placeholder="linkedin.com/in/name" {...field('linkedinId')} />
      </div>
      <FormField
        label="Referred by"
        placeholder="Name of the person who referred this lead"
        hint="Enter the name of the person who referred this lead"
        {...field('referralName')}
      />
      <FormField label="Status" as="select" options={STATUS_OPTIONS} {...field('status')} />
      <FormField
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder={lead?.canLogin ? '••••••••' : 'At least 6 characters'}
        hint={passwordHint}
        {...field('password')}
      />
      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel={lead ? 'Save lead' : 'Add lead'} />
    </form>
  );
}
