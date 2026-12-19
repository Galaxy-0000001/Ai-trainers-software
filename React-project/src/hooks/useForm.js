/**
 * Form state for every form in the app.
 *  - field names may be nested one level: "greenlite.email"
 *  - server validation errors (ApiError.fields) are shown under each field
 *
 *   const form = useForm(initialValues, async (values) => api.save(values));
 *   <input name="name" value={form.values.name} onChange={form.handleChange} />
 */
import { useState } from 'react';

function getIn(values, name) {
  return name.split('.').reduce((value, key) => value?.[key], values);
}

function setIn(values, name, value) {
  const [first, second] = name.split('.');
  if (!second) return { ...values, [first]: value };
  return { ...values, [first]: { ...values[first], [second]: value } };
}

export function useForm(initialValues, onSubmit) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function setValue(name, value) {
    setValues((previous) => setIn(previous, name, value));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    setValue(name, type === 'checkbox' ? checked : value);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFormError('');
    try {
      await onSubmit(values);
    } catch (error) {
      const fields = error.fields || {};
      const messages = Object.values(fields);
      setErrors(fields);
      // List the problems too, so an error on a field that is not on screen is never hidden
      setFormError(messages.length > 0 ? `${error.message}: ${messages.join(' · ')}` : error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return {
    values,
    errors,
    formError,
    submitting,
    setValue,
    handleChange,
    handleSubmit,
    valueOf: (name) => getIn(values, name) ?? '',
  };
}
