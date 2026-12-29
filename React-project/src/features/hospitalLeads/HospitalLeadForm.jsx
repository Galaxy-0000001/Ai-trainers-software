import Alert from '../../components/ui/Alert';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { HOSPITAL_LEAD_STATUSES } from '../../utils/constants';

const STATUS_OPTIONS = HOSPITAL_LEAD_STATUSES.map(({ value, label }) => ({ value, label }));

export default function HospitalLeadForm({ hospitalLead, onSubmit, onCancel }) {
  const form = useForm(
    {
      hospitalId: hospitalLead?.hospitalId ?? '',
      hospitalName: hospitalLead?.hospitalName ?? '',
      hospitalType: hospitalLead?.hospitalType ?? '',
      phone: hospitalLead?.phone ?? '',
      doctorName: hospitalLead?.doctorName ?? '',
      email: hospitalLead?.email ?? '',
      pincode: hospitalLead?.pincode ?? '',
      address: hospitalLead?.address ?? '',
      status: hospitalLead?.status ?? 'new',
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Hospital ID" autoFocus {...field('hospitalId')} />
        <FormField label="Hospital name" required {...field('hospitalName')} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Hospital type" {...field('hospitalType')} />
        <FormField
          label="Contact number"
          type="tel"
          required
          hint="Use the international country code for WhatsApp"
          {...field('phone')}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Doctor name" {...field('doctorName')} />
        <FormField label="Email ID" type="email" {...field('email')} />
      </div>
      <FormField
        label="Pincode"
        inputMode="numeric"
        {...field('pincode')}
      />
      <FormField label="Address" as="textarea" rows={2} {...field('address')} />
      <FormField label="Status" as="select" options={STATUS_OPTIONS} {...field('status')} />
      <FormActions
        onCancel={onCancel}
        submitting={form.submitting}
        submitLabel={hospitalLead ? 'Save hospital lead' : 'Add hospital lead'}
      />
    </form>
  );
}
