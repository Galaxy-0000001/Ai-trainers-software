import Button from './Button';

/** Cancel + submit buttons at the bottom of every form. */
export default function FormActions({ onCancel, submitting, submitLabel = 'Save', submittingLabel = 'Saving…' }) {
  return (
    <footer className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
      <Button variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" disabled={submitting}>
        {submitting ? submittingLabel : submitLabel}
      </Button>
    </footer>
  );
}
