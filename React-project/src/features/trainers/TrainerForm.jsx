/**
 * Add / edit form for an AI trainer. Used by "Add AI trainer",
 * the Edit button on the details page, and "Convert lead to trainer".
 */
import { useEffect, useRef, useState } from 'react';
import { KeyRound, Phone, UserRound, StickyNote } from 'lucide-react';
import { trainersApi } from '../../api/trainersApi';
import Alert from '../../components/ui/Alert';
import { Card } from '../../components/ui/Card';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import { useForm } from '../../hooks/useForm';
import { TRAINER_STATUSES, TRAINER_TYPES } from '../../utils/constants';

function Section({ icon: Icon, title, description, children }) {
  return (
    <div className="grid grid-cols-1 gap-4 border-t border-slate-100 py-6 first:border-t-0 first:pt-0 lg:grid-cols-3 lg:gap-8">
      <div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Icon className="size-4 text-indigo-500" aria-hidden="true" />
          {title}
        </h3>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">{children}</div>
    </div>
  );
}

export default function TrainerForm({ initialValues, isEdit = false, submitLabel, onSubmit, onCancel }) {
  const form = useForm(initialValues, onSubmit);
  const [nextCode, setNextCode] = useState('');
  const typedCode = useRef(initialValues.trainerCode);
  typedCode.current = form.values.trainerCode;

  // New trainer: fill the ID with the next one in sequence (the admin can still change it)
  useEffect(() => {
    if (isEdit) return undefined;
    let active = true;
    trainersApi
      .nextCode()
      .then(({ code }) => {
        if (!active) return;
        setNextCode(code);
        if (!typedCode.current) form.setValue('trainerCode', code); // never overwrite what the admin typed
      })
      .catch(() => {}); // the admin can still type an ID
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit]);

  const codeHint =
    !nextCode ? undefined : form.values.trainerCode === nextCode ? (
      'Next in sequence. You can change it.'
    ) : (
      <>
        Next in sequence is <span className="font-mono font-semibold">{nextCode}</span> ·{' '}
        <button type="button" className="cursor-pointer font-semibold text-indigo-600 hover:underline" onClick={() => form.setValue('trainerCode', nextCode)}>
          Use it
        </button>
      </>
    );

  // Shorthand for the props every field needs
  const field = (name) => ({
    name,
    value: form.valueOf(name),
    onChange: form.handleChange,
    error: form.errors[name],
  });

  const passwordHint = isEdit ? 'Leave empty to keep the current password' : undefined;

  return (
    <form onSubmit={form.handleSubmit} noValidate>
      <Card>
        {form.formError && (
          <div className="mb-6">
            <Alert>{form.formError}</Alert>
          </div>
        )}

        <Section icon={UserRound} title="Basic info" description="Who the trainer is and where they are in their journey.">
          <FormField label="ID" required placeholder="e.g. AIT-001" hint={codeHint} {...field('trainerCode')} />
          <FormField label="Name" required {...field('name')} />
          <FormField label="Trainer type" as="select" options={TRAINER_TYPES} required {...field('role')} />
          <FormField label="Trainer status" as="select" options={TRAINER_STATUSES} required {...field('status')} />
        </Section>

        <Section icon={Phone} title="Contact info">
          <FormField label="Email ID" type="email" required {...field('email')} />
          <FormField label="Phone no." type="tel" required {...field('phone')} />
          <FormField
            label="LinkedIn ID"
            placeholder="linkedin.com/in/name"
            className="sm:col-span-2"
            {...field('linkedinId')}
          />
        </Section>

        <Section
          icon={KeyRound}
          title="Platform accounts"
          description="The trainer logs in to this app with the Greenlite email and password. Hirepower is optional."
        >
          <FormField label="Greenlite email" type="email" required {...field('greenlite.email')} />
          <FormField
            label="Greenlite password"
            autoComplete="off"
            required={!isEdit}
            hint={passwordHint}
            {...field('greenlite.password')}
          />
          <FormField label="Hirepower email" type="email" {...field('hirepower.email')} />
          <FormField label="Hirepower password" autoComplete="off" hint={passwordHint} {...field('hirepower.password')} />
        </Section>

        <Section icon={StickyNote} title="Other details">
          <FormField
            label="Referred by"
            placeholder="Name of the person who referred this trainer"
            hint="Enter the name of the person who referred this trainer"
            {...field('referralName')}
          />
          <div className="hidden sm:block" />
          <FormField label="Description" as="textarea" rows={3} className="sm:col-span-2" {...field('description')} />
          <FormField label="Project name" placeholder="Enter project name" {...field('optional1')} />
          <FormField label="Optional 2" {...field('optional2')} />
        </Section>
      </Card>

      <div className="mt-4">
        <FormActions
          onCancel={onCancel}
          submitting={form.submitting}
          submitLabel={submitLabel ?? (isEdit ? 'Save changes' : 'Add AI trainer')}
        />
      </div>
    </form>
  );
}
