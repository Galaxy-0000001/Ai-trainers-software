import { useMemo, useState } from 'react';
import { MessageCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import { whatsappTemplatesApi } from '../../api/whatsappTemplatesApi';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import Loader from '../../components/ui/Loader';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';
import SearchInput from '../../components/ui/SearchInput';
import { useFetch } from '../../hooks/useFetch';
import { unknownTemplatePlaceholders } from '../../utils/format';

const EMPTY_TEMPLATE = { name: '', description: '' };
const VARIABLES = [
  { value: '{{name}}', label: 'Name' },
  { value: '{{checkin-date}}', label: 'Check-in date' },
  { value: '{{Week covered}}', label: 'Week covered' },
  { value: '{{date}}', label: 'Payment date' },
  { value: '{{amount}}', label: 'Payment amount' },
];

export default function WhatsappTemplatesPage() {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deletingTemplate, setDeletingTemplate] = useState(false);
  const [form, setForm] = useState(EMPTY_TEMPLATE);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const { data: templates, loading, error, reload } = useFetch(
    () => whatsappTemplatesApi.list(),
    [],
  );

  const visibleTemplates = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return templates || [];
    return (templates || []).filter((template) =>
      `${template.name} ${template.description}`.toLowerCase().includes(query),
    );
  }, [templates, search]);

  function openCreate() {
    setForm(EMPTY_TEMPLATE);
    setEditing(null);
    setFormError('');
    setModalOpen(true);
  }

  function openEdit(template) {
    setForm({ name: template.name, description: template.description });
    setEditing(template);
    setFormError('');
    setModalOpen(true);
  }

  function closeForm() {
    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_TEMPLATE);
    setFormError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setFormError('Enter a template name');
      return;
    }
    if (!form.description.trim()) {
      setFormError('Enter a template description');
      return;
    }
    const unknown = unknownTemplatePlaceholders(form.description);
    if (unknown.length > 0) {
      setFormError(`Unknown dynamic value: ${unknown.join(', ')}. Use the buttons below the message.`);
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editing) await whatsappTemplatesApi.update(editing.id, form);
      else await whatsappTemplatesApi.create(form);
      closeForm();
      await reload();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!deleting) return;
    setDeletingTemplate(true);
    setFormError('');
    try {
      await whatsappTemplatesApi.remove(deleting.id);
      setDeleting(null);
      await reload();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setDeletingTemplate(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader
        title="WhatsApp templates"
        description="Create reusable WhatsApp message templates."
        actions={
          <Button icon={Plus} onClick={openCreate}>
            Add template
          </Button>
        }
      />

      {formError && !modalOpen && !deleting && <Alert>{formError}</Alert>}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <SearchInput
          placeholder="Search template name or description..."
          value={search}
          onChange={setSearch}
        />
      </section>

      {loading && !templates ? (
        <Loader />
      ) : error ? (
        <Alert>{error.message}</Alert>
      ) : visibleTemplates.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
          <MessageCircle className="mx-auto size-8 text-slate-300" />
          <p className="mt-3 font-semibold text-slate-700">No WhatsApp templates found</p>
          <p className="mt-1 text-sm text-slate-500">Add a template to get started.</p>
        </section>
      ) : (
        <div className="grid gap-3">
          {visibleTemplates.map((template) => (
            <article
              key={template.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                  <MessageCircle className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-slate-900">{template.name}</h2>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {template.description}
                      </p>
                    </div>
                    <div className="ml-auto flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(template)}
                        className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                        aria-label="Edit template"
                        title="Edit"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(template)}
                        className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete template"
                        title="Delete"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Edit WhatsApp template' : 'Add WhatsApp template'} onClose={closeForm}>
          <form onSubmit={submit} className="grid gap-4">
            {formError && <Alert>{formError}</Alert>}
            <FormField
              label="Template name"
              name="template-name"
              required
              maxLength={150}
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="e.g. Payment follow-up"
            />
            <FormField
              label="Description"
              name="template-description"
              as="textarea"
              required
              rows={7}
              maxLength={5000}
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              placeholder="Write the WhatsApp message..."
            />
            <div>
              <p className="mb-2 text-xs font-medium text-slate-500">Dynamic values</p>
              <div className="flex flex-wrap gap-2">
                {VARIABLES.map((variable) => (
                  <button
                    key={variable.value}
                    type="button"
                    onClick={() => setForm((current) => ({
                      ...current,
                      description: `${current.description}${current.description ? ' ' : ''}${variable.value}`,
                    }))}
                    className="cursor-pointer rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-indigo-50 hover:text-indigo-600 hover:ring-indigo-200"
                  >
                    {variable.label}: <span className="font-mono">{variable.value}</span>
                  </button>
                ))}
              </div>
            </div>
            <FormActions
              onCancel={closeForm}
              submitting={saving}
              submitLabel={editing ? 'Update template' : 'Add template'}
            />
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete WhatsApp template" onClose={() => !deletingTemplate && setDeleting(null)} size="sm">
          <div className="grid gap-4">
            {formError && <Alert>{formError}</Alert>}
            <p className="text-sm leading-6 text-slate-600">
              Are you sure you want to delete this template? This action cannot be undone.
            </p>
            <p className="rounded-xl bg-slate-50 px-4 py-3">
              <strong className="block text-sm text-slate-900">{deleting.name}</strong>
              <span className="mt-1 block text-sm whitespace-pre-wrap text-slate-600">
                {deleting.description}
              </span>
            </p>
            <footer className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                onClick={() => setDeleting(null)}
                disabled={deletingTemplate}
              >
                Cancel
              </Button>
              <Button variant="danger" onClick={remove} disabled={deletingTemplate}>
                {deletingTemplate ? 'Deleting...' : 'Delete'}
              </Button>
            </footer>
          </div>
        </Modal>
      )}
    </div>
  );
}
