import { useMemo, useState } from 'react';
import { Check, CheckCircle2, Circle, NotebookPen, Pencil, Plus, Trash2 } from 'lucide-react';
import { notesApi } from '../../api/notesApi';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import Loader from '../../components/ui/Loader';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';
import SearchInput from '../../components/ui/SearchInput';
import Segmented from '../../components/ui/Segmented';
import StatCard from '../../components/ui/StatCard';
import { useFetch } from '../../hooks/useFetch';
import { cn } from '../../utils/cn';

function todayValue() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00`);
  const today = todayValue();
  if (value === today) return 'Today';
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

const EMPTY_NOTE = {
  content: '',
  noteDate: todayValue(),
  status: 'pending',
};

export default function NotesPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deletingNote, setDeletingNote] = useState(false);
  const [form, setForm] = useState(EMPTY_NOTE);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const filters = {
    status: statusFilter === 'all' ? undefined : statusFilter,
    date: dateFilter || undefined,
  };
  const { data: notes, loading, error, reload } = useFetch(
    () => notesApi.list(filters),
    [statusFilter, dateFilter],
  );

  const visibleNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return notes || [];
    return (notes || []).filter((note) =>
      note.content.toLowerCase().includes(query),
    );
  }, [notes, search]);

  const groups = useMemo(() => {
    const grouped = new Map();
    for (const note of visibleNotes) {
      if (!grouped.has(note.noteDate)) grouped.set(note.noteDate, []);
      grouped.get(note.noteDate).push(note);
    }
    return [...grouped.entries()].sort(([a], [b]) => b.localeCompare(a));
  }, [visibleNotes]);

  const allNotes = notes || [];
  const pendingCount = allNotes.filter((note) => note.status === 'pending').length;
  const doneCount = allNotes.filter((note) => note.status === 'done').length;

  function openCreate() {
    setForm({ ...EMPTY_NOTE, noteDate: dateFilter || todayValue() });
    setFormError('');
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(note) {
    setForm({
      content: note.content,
      noteDate: note.noteDate,
      status: note.status,
    });
    setFormError('');
    setEditing(note);
    setModalOpen(true);
  }

  function closeForm() {
    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_NOTE);
    setFormError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.content.trim()) {
      setFormError('Enter a note');
      return;
    }
    if (!form.noteDate) {
      setFormError('Select a note date');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      if (editing) await notesApi.update(editing.id, form);
      else await notesApi.create(form);
      closeForm();
      await reload();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(note) {
    try {
      await notesApi.setStatus(note.id, note.status === 'done' ? 'pending' : 'done');
      await reload();
    } catch (error) {
      setFormError(error.message);
    }
  }

  function openDelete(note) {
    setDeleting(note);
  }

  async function remove() {
    if (!deleting) return;
    setDeletingNote(true);
    setFormError('');
    try {
      await notesApi.remove(deleting.id);
      setDeleting(null);
      await reload();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setDeletingNote(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader
        title="Notes"
        description="Keep date-wise notes and track what is pending or done."
        actions={
          <Button icon={Plus} onClick={openCreate}>
            Add note
          </Button>
        }
      />

      {formError && <Alert>{formError}</Alert>}

      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={Circle} tone="amber" label="Pending" value={pendingCount} />
        <StatCard icon={CheckCircle2} tone="emerald" label="Done" value={doneCount} />
      </div>

      <section className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <SearchInput
          label="Search notes"
          placeholder="Search notes..."
          value={search}
          onChange={setSearch}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Segmented
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'pending', label: 'Pending' },
              { value: 'done', label: 'Done' },
            ]}
          />
          <FormField
            label="Date"
            name="date-filter"
            type="date"
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            className="sm:w-48"
          />
        </div>
      </section>

      {loading && !notes ? (
        <Loader />
      ) : error ? (
        <Alert>{error.message}</Alert>
      ) : groups.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
          <NotebookPen className="mx-auto size-8 text-slate-300" />
          <p className="mt-3 font-semibold text-slate-700">No notes found</p>
          <p className="mt-1 text-sm text-slate-500">Add a note to get started.</p>
        </section>
      ) : (
        <div className="grid gap-5">
          {groups.map(([date, dateNotes]) => (
            <section key={date} className="grid gap-3">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <span className="h-px bg-slate-200" />
                <h2 className="text-sm font-bold text-center text-slate-800">
                  {formatDate(date)}
                  <span className="ml-2 text-xs font-medium text-slate-400">({dateNotes.length})</span>
                </h2>
                <span className="h-px bg-slate-200" />
              </div>

              <div className="grid gap-3">
                {dateNotes.map((note) => (
                  <article
                    key={note.id}
                    className={cn(
                      'rounded-2xl border bg-white p-4 shadow-sm transition',
                      note.status === 'done'
                        ? 'border-emerald-200 bg-emerald-50/30'
                        : 'border-slate-200',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleStatus(note)}
                        className={cn(
                          'mt-0.5 grid size-9 shrink-0 place-items-center rounded-full ring-1 transition',
                          note.status === 'done'
                            ? 'bg-emerald-600 text-white ring-emerald-600'
                            : 'bg-white text-slate-300 ring-slate-300 hover:text-emerald-600',
                        )}
                        aria-label={note.status === 'done' ? 'Mark as pending' : 'Mark as done'}
                      >
                        {note.status === 'done'
                          ? <Check className="size-5" aria-hidden="true" />
                          : <Circle className="size-5" aria-hidden="true" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className={cn(
                              'whitespace-pre-wrap text-sm leading-6 text-slate-700',
                              note.status === 'done' && 'text-slate-400',
                            )}>
                              {note.content}
                            </p>
                          </div>
                          <div className="ml-auto flex shrink-0 items-center gap-1">
                            <span className={cn(
                              'mr-1 rounded-full px-2 py-1 text-[11px] font-bold',
                              note.status === 'done'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700',
                            )}>
                              {note.status === 'done' ? 'Done' : 'Pending'}
                            </span>
                            <button
                              type="button"
                              onClick={() => openEdit(note)}
                              className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                              aria-label="Edit note"
                              title="Edit"
                            >
                              <Pencil className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openDelete(note)}
                              className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                              aria-label="Delete note"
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
            </section>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Edit note' : 'Add note'} onClose={closeForm}>
          <form onSubmit={submit} className="grid gap-4">
            {formError && <Alert>{formError}</Alert>}
            <FormField
              label="Note"
              name="content"
              as="textarea"
              required
              rows={5}
              maxLength={5000}
              value={form.content}
              onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))}
              placeholder="Write your note..."
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Date"
                name="note-date"
                type="date"
                required
                value={form.noteDate}
                onChange={(event) => setForm((current) => ({ ...current, noteDate: event.target.value }))}
              />
              <FormField
                label="Status"
                name="note-status"
                as="select"
                value={form.status}
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                options={[
                  { value: 'pending', label: 'Pending' },
                  { value: 'done', label: 'Done' },
                ]}
              />
            </div>
            <FormActions
              onCancel={closeForm}
              submitting={saving}
              submitLabel={editing ? 'Update note' : 'Add note'}
            />
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete note" onClose={() => !deletingNote && setDeleting(null)} size="sm">
          <div className="grid gap-4">
            {formError && <Alert>{formError}</Alert>}
            <p className="text-sm leading-6 text-slate-600">
              Are you sure you want to delete this note? This action cannot be undone.
            </p>
            <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm whitespace-pre-wrap text-slate-700">
              {deleting.content}
            </p>
            <footer className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <Button
                variant="secondary"
                onClick={() => setDeleting(null)}
                disabled={deletingNote}
              >
                Cancel
              </Button>
              <Button variant="danger" onClick={remove} disabled={deletingNote}>
                {deletingNote ? 'Deleting...' : 'Delete'}
              </Button>
            </footer>
          </div>
        </Modal>
      )}
    </div>
  );
}
