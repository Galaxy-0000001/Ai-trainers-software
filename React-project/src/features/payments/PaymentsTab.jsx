/** Greenlite payment history: every withdrawal, what reached the bank, and commission. */
import { useState } from 'react';
import { ArrowDownToLine, HandCoins, Landmark, Pencil, Plus, Trash2, Wallet } from 'lucide-react';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import StatCard from '../../components/ui/StatCard';
import { paymentsApi } from '../../api/paymentsApi';
import { formatDate, formatMoney } from '../../utils/format';
import CommissionStatus from './CommissionStatus';
import PaymentForm from './PaymentForm';

export default function PaymentsTab({ trainerId, data, reload, canEdit }) {
  const [editing, setEditing] = useState(null); // null | 'new' | payment
  const { payments, summary } = data;

  async function savePayment(values) {
    if (editing === 'new') await paymentsApi.create(trainerId, values);
    else await paymentsApi.update(trainerId, editing.id, values);
    setEditing(null);
    reload();
  }

  async function deletePayment(payment) {
    if (!window.confirm(`Delete the payment of ${formatMoney(payment.withdrawalAmount)}?`)) return;
    try {
      await paymentsApi.remove(trainerId, payment.id);
      reload();
    } catch (error) {
      window.alert(error.message);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={ArrowDownToLine} tone="indigo" label="Withdrawn from Greenlite" value={formatMoney(summary.totalWithdrawn)} hint={`${summary.paymentCount} withdrawals`} />
        <StatCard icon={Landmark} tone="emerald" label="Received in bank" value={formatMoney(summary.totalReceived)} />
        <StatCard icon={HandCoins} tone="violet" label="Commission paid to us" value={formatMoney(summary.totalCommissionPaid)} />
      </div>

      <Card flush className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <h3 className="font-semibold text-slate-900">Payment history</h3>
            <p className="text-sm text-slate-500">Greenlite withdrawals, newest first</p>
          </div>
          {canEdit && (
            <Button icon={Plus} onClick={() => setEditing('new')}>
              Add payment
            </Button>
          )}
        </div>

        {payments.length === 0 ? (
          <EmptyState title="No payments yet" icon={Wallet}>
            {canEdit ? 'Click "Add payment" to record the first withdrawal.' : 'Payments will appear here.'}
          </EmptyState>
        ) : (
          <div className="max-w-full overflow-x-auto overscroll-x-contain">
            <table className="data-table min-w-max">
              <thead>
                <tr>
                  <th>Withdrawn on</th>
                  <th className="num">Withdrawn</th>
                  <th>Received on</th>
                  <th className="num">Received in bank</th>
                  <th>Commission</th>
                  <th>Notes</th>
                  {canEdit && <th aria-label="Actions" />}
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/60">
                    <td className="font-medium text-slate-900">{formatDate(payment.withdrawalDate)}</td>
                    <td className="num">{formatMoney(payment.withdrawalAmount)}</td>
                    <td>{formatDate(payment.receivedDate)}</td>
                    <td className="num font-semibold text-emerald-700">{formatMoney(payment.receivedAmount)}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <CommissionStatus paid={payment.commissionPaid} />
                        {payment.commissionPaid && <span className="tabular-nums">{formatMoney(payment.commissionAmount)}</span>}
                      </div>
                    </td>
                    <td className="max-w-48 truncate text-slate-500">{payment.notes || '—'}</td>
                    {canEdit && (
                      <td>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setEditing(payment)} aria-label="Edit payment" />
                          <Button variant="ghost" size="sm" icon={Trash2} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => deletePayment(payment)} aria-label="Delete payment" />
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {editing && (
        <Modal title={editing === 'new' ? 'Add payment' : 'Edit payment'} onClose={() => setEditing(null)}>
          <PaymentForm payment={editing === 'new' ? null : editing} onSubmit={savePayment} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}
