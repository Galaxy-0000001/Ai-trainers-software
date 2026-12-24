/** Greenlite payment history: every payment (1st, 2nd...), what reached the bank, and commission. */
import { useState } from 'react';
import { ArrowDownToLine, CircleCheckBig, HandCoins, Landmark, Pencil, Plus, RefreshCw, Trash2, Wallet } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import StatCard from '../../components/ui/StatCard';
import { paymentsApi } from '../../api/paymentsApi';
import { cn } from '../../utils/cn';
import { formatCurrency, formatDate, formatMoney, formatNumber, ordinal } from '../../utils/format';
import CommissionStatus from './CommissionStatus';
import PaymentDetails from './PaymentDetails';
import PaymentForm from './PaymentForm';

function AmountCell({ value, currency }) {
  if (value === null) return <span className="text-slate-400">—</span>;
  return <span className="font-semibold text-slate-900">{formatCurrency(value, currency)}</span>;
}

export default function PaymentsTab({ trainerId, trainer, data, reload, canEdit, canDelete = canEdit, canEditFinancials = canEdit }) {
  const [editing, setEditing] = useState(null); // null | 'new' | payment
  const [viewing, setViewing] = useState(null); // payment shown in the details popup
  const [refreshing, setRefreshing] = useState(false);
  const { payments, summary } = data;

  async function refresh() {
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }

  async function savePayment(values) {
    if (editing === 'new') await paymentsApi.create(trainerId, values);
    else await paymentsApi.update(trainerId, editing.id, values);
    setEditing(null);
    reload();
  }

  async function deletePayment(payment) {
    if (!window.confirm(`Delete the ${ordinal(payment.number)} payment (${formatMoney(payment.withdrawalAmount)})?`)) return;
    try {
      await paymentsApi.remove(trainerId, payment.id);
      reload();
    } catch (error) {
      window.alert(error.message);
    }
  }

  async function saveReceivedInBank(received) {
    const updated = await paymentsApi.update(trainerId, viewing.id, {
      withdrawalAmountInr: viewing.withdrawalAmount ?? '',
      withdrawalAmountUsd: viewing.withdrawalAmountUsd ?? '',
      dollarPrice: viewing.exchangeRate ?? '',
      tasksPaid: viewing.tasksPaid ?? '',
      weekStartDate: viewing.weekStartDate ?? '',
      weekEndDate: viewing.weekEndDate ?? '',
      approvedDate: viewing.approvedDate ?? '',
      approvedAmountUsd: viewing.approvedAmountUsd ?? '',
      approvedExchangeRate: viewing.approvedExchangeRate ?? '',
      approvedAmount: viewing.approvedAmount ?? '',
      approvedTasks: viewing.approvedTasks ?? '',
      removeAttachment: false,
      receivedAmount: received.receivedAmount,
      receivedDate: received.receivedDate,
      commissionPaid: Boolean(viewing.commissionPaid),
      commissionPercent: viewing.commissionPercent ?? '',
      commissionAmount: viewing.commissionAmount ?? '',
      commissionPaidDate: viewing.commissionPaidDate ?? '',
      notes: viewing.notes ?? '',
    });
    setViewing(updated);
    await reload();
    return updated;
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={ArrowDownToLine}
          tone="indigo"
          label="Greenlite amount"
          value={formatMoney(summary.totalWithdrawn)}
          hint={`≈ ${formatCurrency(summary.totalWithdrawnUsd, 'USD')} · ${summary.paymentCount} payments`}
        />
        <StatCard icon={CircleCheckBig} tone="sky" label="Total tasks paid" value={formatNumber(summary.totalTasksPaid)} />
        <StatCard icon={Landmark} tone="emerald" label="Received in bank" value={formatMoney(summary.totalReceived)} />
        <StatCard icon={HandCoins} tone="violet" label="Commission paid to us" value={formatMoney(summary.totalCommissionPaid)} />
      </div>

      <Card flush className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Payment history</h3>
            <p className="text-xs text-slate-500">Greenlite payments, newest first · click a row for details</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              onClick={refresh}
              disabled={refreshing}
              aria-label="Refresh payment history"
              title="Refresh"
              className="px-2.5"
            >
              <RefreshCw className={cn('size-4', refreshing && 'animate-spin')} aria-hidden="true" />
            </Button>
            {canEdit && (
              <Button icon={Plus} onClick={() => setEditing('new')}>
                Add payment
              </Button>
            )}
          </div>
        </div>

        {payments.length === 0 ? (
          <EmptyState title="No payments yet" icon={Wallet}>
            {canEdit ? 'Click "Add payment" to record the first payment.' : 'Payments will appear here.'}
          </EmptyState>
        ) : (
          <div className="max-w-full overflow-x-auto overscroll-x-contain">
            <table className="data-table min-w-max">
              <thead>
                <tr>
                  <th>Payment</th>
                  <th>Week covered</th>
                  <th className="num">USD amount</th>
                  <th className="num">INR amount</th>
                  <th className="num">Paid tasks</th>
                  <th className="num">Received in bank</th>
                  <th>Payment status</th>
                  <th>Commission</th>
                  {(canEdit || canDelete) && <th aria-label="Actions" />}
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="cursor-pointer hover:bg-indigo-50/40" onClick={() => setViewing(payment)}>
                    <td>
                      <Badge tone={payment.number === 1 ? 'violet' : 'indigo'}>{ordinal(payment.number)} payment</Badge>
                    </td>
                    <td className="text-slate-600">
                      {payment.weekStartDate && payment.weekEndDate
                        ? `${formatDate(payment.weekStartDate)} - ${formatDate(payment.weekEndDate)}`
                        : 'Not specified'}
                    </td>
                    <td className="num">
                      <AmountCell value={payment.withdrawalAmountUsd} currency="USD" />
                    </td>
                    <td className="num">
                      <AmountCell value={payment.withdrawalAmount} currency="INR" />
                    </td>
                    <td className="num">{payment.tasksPaid === null ? '—' : formatNumber(payment.tasksPaid)}</td>
                    <td className="num">
                      <p className="font-semibold text-emerald-700">{formatMoney(payment.receivedAmount)}</p>
                      {payment.receivedDate && <p className="text-xs text-slate-500">{formatDate(payment.receivedDate)}</p>}
                    </td>
                    <td>
                      {!payment.commissionPaid ? (
                        <Badge tone="amber">Waiting payment</Badge>
                      ) : (
                        <Badge tone="emerald">Received</Badge>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <CommissionStatus paid={payment.commissionPaid} />
                        {payment.commissionPaid && <span className="tabular-nums">{formatMoney(payment.commissionAmount)}</span>}
                      </div>
                    </td>
                    {(canEdit || canDelete) && (
                      <td>
                        <div className="flex justify-end gap-1" onClick={(event) => event.stopPropagation()}>
                          {canEdit && <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setEditing(payment)} aria-label="Edit payment" />}
                          {canDelete && <Button variant="ghost" size="sm" icon={Trash2} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => deletePayment(payment)} aria-label="Delete payment" />}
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

      {viewing && (
        <Modal title="Payment details" size="lg" onClose={() => setViewing(null)}>
          <PaymentDetails
            payment={viewing}
            trainer={trainer}
            canEdit={canEdit}
            onReceivedChange={saveReceivedInBank}
            onClose={() => setViewing(null)}
            onEdit={() => {
              setEditing(viewing);
              setViewing(null);
            }}
          />
        </Modal>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Add payment' : 'Edit payment'} size="lg" onClose={() => setEditing(null)}>
          <PaymentForm
            payment={editing === 'new' ? null : editing}
            number={editing === 'new' ? payments.length + 1 : editing.number}
            canEditFinancials={canEditFinancials}
            onSubmit={savePayment}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  );
}
