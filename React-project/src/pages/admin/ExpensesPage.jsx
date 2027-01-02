import { useMemo, useState } from 'react';
import { Banknote, HandCoins, Pencil, Plus, Receipt, Trash2 } from 'lucide-react';
import { expensesApi } from '../../api/expensesApi';
import { dashboardApi } from '../../api/dashboardApi';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import FormActions from '../../components/ui/FormActions';
import FormField from '../../components/ui/FormField';
import Loader from '../../components/ui/Loader';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';
import StatCard from '../../components/ui/StatCard';
import { useFetch } from '../../hooks/useFetch';
import { formatDate, formatMoney, today } from '../../utils/format';

const EMPTY_FORM = { amount: '', expenseDate: today(), senderName: '', description: '' };

export default function ExpensesPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const { data, loading, error, reload } = useFetch(
    async () => {
      const [expenses, dashboard] = await Promise.all([expensesApi.list(), dashboardApi.get()]);
      return { expenses, totalCommission: Number(dashboard.payments.totalCommissionPaid) };
    },
    [],
  );

  const expenses = data?.expenses ?? [];
  const totalExpensesCents = useMemo(
    () => expenses.reduce((sum, expense) => sum + Math.round(Number(expense.amount) * 100), 0),
    [expenses],
  );
  const totalExpenses = totalExpensesCents / 100;
  const remainingCommission = (
    Math.round((data?.totalCommission ?? 0) * 100) - totalExpensesCents
  ) / 100;

  function openCreate() {
    setForm({ ...EMPTY_FORM, expenseDate: today() });
    setFormError('');
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(expense) {
    setForm({
      amount: String(expense.amount),
      expenseDate: expense.expenseDate,
      senderName: expense.senderName,
      description: expense.description,
    });
    setFormError('');
    setEditing(expense);
    setModalOpen(true);
  }

  function closeForm() {
    setModalOpen(false);
    setEditing(null);
    setForm({ ...EMPTY_FORM, expenseDate: today() });
    setFormError('');
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing) await expensesApi.update(editing.id, form);
      else await expensesApi.create(form);
      closeForm();
      await reload();
    } catch (submitError) {
      setFormError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeExpense() {
    if (!deleting) return;
    setSaving(true);
    setFormError('');
    try {
      await expensesApi.remove(deleting.id);
      setDeleting(null);
      await reload();
    } catch (deleteError) {
      setFormError(deleteError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader
        title="Expenses"
        description="Record expenses and see what remains from your bank commission."
        actions={<Button icon={Plus} onClick={openCreate}>Add expense</Button>}
      />

      {error && <Alert>{error.message}</Alert>}
      {formError && !modalOpen && <Alert>{formError}</Alert>}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={HandCoins} tone="violet" label="Total commission" value={formatMoney(data?.totalCommission ?? 0)} />
        <StatCard icon={Receipt} tone="rose" label="Total expenses" value={formatMoney(totalExpenses)} />
        <StatCard icon={Banknote} tone={remainingCommission < 0 ? 'amber' : 'emerald'} label="Remaining bank commission" value={formatMoney(remainingCommission)} />
      </div>

      {loading && !data ? (
        <Loader />
      ) : error ? null : expenses.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center">
          <Receipt className="mx-auto size-8 text-slate-300" />
          <p className="mt-3 font-semibold text-slate-700">No expenses recorded</p>
          <p className="mt-1 text-sm text-slate-500">Add an expense to track spending against your commission.</p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">Expense history</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Sender name</th>
                  <th>Description</th>
                  <th className="num">Amount</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap">{formatDate(expense.expenseDate)}</td>
                    <td className="font-medium text-slate-800">{expense.senderName}</td>
                    <td className="min-w-48 whitespace-pre-wrap text-slate-600">{expense.description}</td>
                    <td className="num whitespace-nowrap font-semibold">{formatMoney(expense.amount)}</td>
                    <td className="text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(expense)}
                        className="mr-1 inline-grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                        aria-label="Edit expense"
                        title="Edit"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => { setDeleting(expense); setFormError(''); }}
                        className="inline-grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete expense"
                        title="Delete"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {modalOpen && (
        <Modal title={editing ? 'Edit expense' : 'Add expense'} onClose={closeForm}>
          <form onSubmit={submit} className="grid gap-4">
            {formError && <Alert>{formError}</Alert>}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Amount"
                name="expense-amount"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={form.amount}
                onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
                placeholder="Enter amount"
              />
              <FormField
                label="Date"
                name="expense-date"
                type="date"
                required
                value={form.expenseDate}
                onChange={(event) => setForm((current) => ({ ...current, expenseDate: event.target.value }))}
              />
            </div>
            <FormField
              label="Sender name"
              name="expense-sender"
              required
              maxLength={150}
              value={form.senderName}
              onChange={(event) => setForm((current) => ({ ...current, senderName: event.target.value }))}
              placeholder="Enter sender name"
            />
            <FormField
              label="Description"
              name="expense-description"
              as="textarea"
              required
              rows={3}
              maxLength={1000}
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              placeholder="What was this expense for?"
            />
            <FormActions
              onCancel={closeForm}
              submitting={saving}
              submitLabel={editing ? 'Update expense' : 'Add expense'}
            />
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete expense" onClose={() => !saving && setDeleting(null)} size="sm">
          <div className="grid gap-4">
            {formError && <Alert>{formError}</Alert>}
            <p className="text-sm leading-6 text-slate-600">Delete this expense? The remaining commission total will be recalculated.</p>
            <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
              {deleting.senderName} - {formatMoney(deleting.amount)}
            </p>
            <footer className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => setDeleting(null)} disabled={saving}>Cancel</Button>
              <Button variant="danger" onClick={removeExpense} disabled={saving}>
                {saving ? 'Deleting...' : 'Delete'}
              </Button>
            </footer>
          </div>
        </Modal>
      )}
    </div>
  );
}
