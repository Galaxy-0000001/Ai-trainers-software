/** Add or edit a lead: just name, email, phone and LinkedIn. */
import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';

export default function LeadForm({ lead, onSubmit, onCancel }) {
  const form = useForm(
    {
      name: lead?.name ?? '',
      email: lead?.email ?? '',
      phone: lead?.phone ?? '',
      linkedinId: lead?.linkedinId ?? '',
    },
    onSubmit,
  );

  const field = (name) => ({
    name,
    value: form.values[name],
    onChange: form.handleChange,
    error: form.errors[name],
  });

  return (
    <form className="grid grid-cols-1 gap-4" onSubmit={form.handleSubmit} noValidate>
      <Alert>{form.formError}</Alert>
      <FormField label="Name" required autoFocus {...field('name')} />
      <FormField label="Email ID" type="email" required {...field('email')} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Phone no." type="tel" {...field('phone')} />
        <FormField label="LinkedIn ID" placeholder="linkedin.com/in/name" {...field('linkedinId')} />
      </div>
      <FormActions onCancel={onCancel} submitting={form.submitting} submitLabel={lead ? 'Save lead' : 'Add lead'} />
    </form>
  );
}
