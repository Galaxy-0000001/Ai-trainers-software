/** Commission: for each bank payment, has the trainer paid our commission? */
import { useState } from 'react';
import { CircleAlert, HandCoins, Landmark } from 'lucide-react';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import StatCard from '../../components/ui/StatCard';
import { paymentsApi } from '../../api/paymentsApi';
import Badge from '../../components/ui/Badge';
import { formatDate, formatMoney, ordinal } from '../../utils/format';
import CommissionForm from './CommissionForm';
import CommissionStatus from './CommissionStatus';
import GreenliteAmount from './GreenliteAmount';

export default function CommissionTab({ trainerId, trainer, data, reload, canEdit }) {
  const [editing, setEditing] = useState(null);
  const { payments, summary } = data;

  async function saveCommission(values) {
    await paymentsApi.updateCommission(trainerId, editing.id, values);
    setEditing(null);
    await reload();
    if (values.commissionPaid) {
      const adminEmail = 'galaxyscript55@gmail.com';
      const recipientEmail = trainer?.email || '';
      const mailUrl = `mailto:${encodeURIComponent(recipientEmail || adminEmail)}?cc=${encodeURIComponent(adminEmail)}&subject=${encodeURIComponent(`Commission paid - ${ordinal(editing.number)} payment`)}&body=${encodeURIComponent(
        `COMMISSION PAID\n` +
        `============================\n\n` +
        `Name: ${trainer?.name || 'Trainer'}\n` +
        `Payment: ${ordinal(editing.number)} payment\n` +
        `Commission amount: ${formatMoney(values.commissionAmount)}\n` +
        `Commission percentage: ${values.commissionPercent === '' ? '—' : `${values.commissionPercent}%`}\n` +
        `Paid on: ${formatDate(values.commissionPaidDate)}\n\n` +
        `Status: Commission paid to us\n\n` +
        `============================\n` +
        `Admin: ${adminEmail}`,
      )}`;
      window.location.assign(mailUrl);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={Landmark} tone="emerald" label="Received in bank" value={formatMoney(summary.totalReceived)} />
        <StatCard icon={HandCoins} tone="violet" label="Commission paid to us" value={formatMoney(summary.totalCommissionPaid)} />
        <StatCard
          icon={CircleAlert}
          tone={summary.unpaidCommissionCount > 0 ? 'amber' : 'slate'}
          label="Payments without commission"
          value={summary.unpaidCommissionCount}
        />
      </div>

      <Card flush>
        <div className="px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-900">Commission per payment</h3>
          <p className="text-xs text-slate-500">Mark each bank payment once its commission is paid</p>
        </div>

        {payments.length === 0 ? (
          <EmptyState title="No bank payments yet" icon={Landmark} />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Payment</th>
                  <th className="num">Greenlite amount</th>
                  <th className="num">Received in bank</th>
                  <th>Commission paid?</th>
                  <th className="num">Commission</th>
                  <th>Paid on</th>
                  {canEdit && <th aria-label="Actions" />}
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/60">
                    <td>
                      <Badge tone="indigo">{ordinal(payment.number)} payment</Badge>
                    </td>
                    <td className="num">
                      <GreenliteAmount payment={payment} />
                    </td>
                    <td className="num">{formatMoney(payment.receivedAmount)}</td>
                    <td>
                      <CommissionStatus paid={payment.commissionPaid} />
                    </td>
                    <td className="num font-semibold">
                      {payment.commissionPaid ? formatMoney(payment.commissionAmount) : '—'}
                      {payment.commissionPercent !== null && (
                        <span className="ml-1.5 text-xs font-normal text-slate-500">({payment.commissionPercent}%)</span>
                      )}
                    </td>
                    <td>{formatDate(payment.commissionPaidDate)}</td>
                    {canEdit && (
                      <td className="text-right">
                        <Button variant={payment.commissionPaid ? 'secondary' : 'primary'} size="sm" onClick={() => setEditing(payment)}>
                          {payment.commissionPaid ? 'Change' : 'Set'}
                        </Button>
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
        <Modal title="Commission" size="sm" onClose={() => setEditing(null)}>
          <CommissionForm payment={editing} onSubmit={saveCommission} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}
