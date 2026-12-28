/** Greenlite payment history: every payment (1st, 2nd...), what reached the bank, and commission. */
import { useState } from 'react';
import { CircleCheckBig, Copy, EllipsisVertical, HandCoins, Landmark, Mail, MessageCircle, Pencil, Plus, RefreshCw, Trash2, Wallet } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import StatCard from '../../components/ui/StatCard';
import { paymentsApi } from '../../api/paymentsApi';
import { cn } from '../../utils/cn';
import { formatCurrency, formatDate, formatMoney, formatNumber, ordinal } from '../../utils/format';
import { renderWhatsappTemplate } from '../../utils/format';
import { whatsappTemplatesApi } from '../../api/whatsappTemplatesApi';
import { useFetch } from '../../hooks/useFetch';
import CommissionStatus from './CommissionStatus';
import PaymentDetails from './PaymentDetails';
import PaymentForm from './PaymentForm';
import { getWorkStatusLabel, getWorkStatusTone } from './workStatus';

export default function PaymentsTab({ trainerId, trainer, data, reload, canEdit, canDelete = canEdit, canEditFinancials = canEdit }) {
  const [editing, setEditing] = useState(null); // null | 'new' | payment
  const [viewing, setViewing] = useState(null); // payment shown in the details popup
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);
  const { payments, summary } = data;
  const { data: templates } = useFetch(() => whatsappTemplatesApi.list(), []);

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(''), 4000);
  }

  function paymentMessage(payment) {
    const week = payment.weekStartDate && payment.weekEndDate
      ? `${formatDate(payment.weekStartDate)} - ${formatDate(payment.weekEndDate)}`
      : 'dates not specified';
    const approvedUsd = payment.approvedAmountUsd === null
      ? 'not specified'
      : formatCurrency(payment.approvedAmountUsd, 'USD');
    const approvedInr = payment.approvedAmount === null
      ? 'not specified'
      : formatMoney(payment.approvedAmount);
    const approvedDate = payment.approvedDate
      ? formatDate(payment.approvedDate)
      : 'not specified';
    const approvedTasks = payment.approvedTasks === null
      ? 'not specified'
      : formatNumber(payment.approvedTasks);
    const exchangeRate = payment.approvedExchangeRate
      ? `1 USD = ${formatMoney(payment.approvedExchangeRate)}`
      : '';

    const fallback = [
      `Hi ${trainer?.name || 'Trainer'},`,
      '',
      `I am following up again regarding my pending payment for ${week}.`,
      `Till now, I have not received my payment and commission in my bank account.`,
      '',
      'Please confirm immediately:',
      'Has the payment been sent? If yes, share the screenshot.',
      'If not, when will it be credited?',
      'Please call me and clear this today.',
      '',
      `Approved: ${approvedTasks} tasks`,
      `Approved amount: ${approvedUsd} · ${approvedInr}`,
      exchangeRate,
      `Approved on ${approvedDate}`,
    ].filter(Boolean).join('\n');

    const template = (templates || []).find((item) =>
      /follow|pending|payment/i.test(item.name),
    ) || (templates || []).find((item) => /follow|pending|payment/i.test(item.description));

    return template
      ? renderWhatsappTemplate(template.description, {
          name: trainer?.name || 'Trainer',
          week,
          date: approvedDate,
          amount: approvedInr,
          checkInDate: trainer?.checkInDate ? formatDate(trainer.checkInDate) : null,
        })
      : fallback;
  }

  async function copyPaymentMessage(payment) {
    const message = paymentMessage(payment);
    try {
      await navigator.clipboard.writeText(message);
      showToast('Payment message copied');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = message;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast('Payment message copied');
    }
  }

  function openWhatsApp(payment) {
    const phoneDigits = String(trainer?.phone || '').replace(/\D/g, '');
    if (!phoneDigits) {
      showToast('Trainer phone number is missing');
      return;
    }
    const whatsappPhone = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
    window.open(
      `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(paymentMessage(payment))}`,
      '_blank',
      'noopener,noreferrer',
    );
  }

  function openEmail(payment) {
    const adminEmail = 'galaxyscript55@gmail.com';
    const recipientEmail = trainer?.email || '';
    const subject = `Pending payment follow-up - ${payment.weekStartDate && payment.weekEndDate
      ? `${formatDate(payment.weekStartDate)} - ${formatDate(payment.weekEndDate)}`
      : 'Week'}`;
    window.location.assign(
      `mailto:${encodeURIComponent(recipientEmail || adminEmail)}?cc=${encodeURIComponent(adminEmail)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(paymentMessage(payment))}`,
    );
  }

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
      workStatus: viewing.workStatus ?? 'work_done',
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
      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-[70] max-w-sm rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-xl"
        >
          {toast}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard icon={CircleCheckBig} tone="sky" label="Total tasks paid" value={formatNumber(summary.totalTasksPaid)} />
        <StatCard icon={Landmark} tone="emerald" label="Received in bank" value={formatMoney(summary.totalReceived)} />
        <StatCard icon={HandCoins} tone="violet" label="Commission paid to us" value={formatMoney(summary.totalCommissionPaid)} />
      </div>

      <Card flush className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Payment history</h3>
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
              <Button size="sm" icon={Plus} onClick={() => setEditing('new')}>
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
                  <th className="text-center">Total approved tasks</th>
                  <th>Approved</th>
                  <th className="num">Received in bank</th>
                  <th>Payment status</th>
                  <th>Commission</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="cursor-pointer hover:bg-indigo-50/40" onClick={() => setViewing(payment)}>
                    <td>
                      <Badge tone={payment.number === 1 ? 'violet' : 'indigo'}>{ordinal(payment.number)} payment</Badge>
                    </td>
                    <td className="text-slate-600">
                      <p>
                        {payment.weekStartDate && payment.weekEndDate
                          ? `${formatDate(payment.weekStartDate)} - ${formatDate(payment.weekEndDate)}`
                          : 'Not specified'}
                      </p>
                      <p className="mt-1">
                        <Badge tone={getWorkStatusTone(payment.workStatus)}>{getWorkStatusLabel(payment.workStatus)}</Badge>
                      </p>
                    </td>
                    <td className="text-center font-semibold">{payment.approvedTasks === null ? '—' : formatNumber(payment.approvedTasks)}</td>
                    <td>
                      <p className="font-semibold text-slate-900">
                        {payment.approvedTasks === null ? '—' : `${formatNumber(payment.approvedTasks)} tasks`}
                      </p>
                      <p className="text-sm text-slate-700">
                        {formatCurrency(payment.approvedAmountUsd, 'USD')} · {formatMoney(payment.approvedAmount)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {payment.approvedDate ? `Approved on ${formatDate(payment.approvedDate)}` : 'Approved date not set'}
                      </p>
                    </td>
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
                    <td>
                      <div className="relative flex justify-end gap-1" onClick={(event) => event.stopPropagation()}>
                        <div className="md:hidden">
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={EllipsisVertical}
                            onClick={() => setOpenMenuId(openMenuId === payment.id ? null : payment.id)}
                            aria-label="Open payment actions"
                            title="Payment actions"
                          />
                          {openMenuId === payment.id && (
                            null
                          )}
                        </div>
                        <div className="hidden gap-1 md:flex">
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={Copy}
                            onClick={() => copyPaymentMessage(payment)}
                            aria-label="Copy payment follow-up message"
                            title="Copy message"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={MessageCircle}
                            onClick={() => openWhatsApp(payment)}
                            aria-label="Send payment follow-up on WhatsApp"
                            title="Send on WhatsApp"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={Mail}
                            onClick={() => openEmail(payment)}
                            aria-label="Send payment follow-up by email"
                            title="Send email"
                          />
                          {canEdit && <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setEditing(payment)} aria-label="Edit payment" />}
                          {canDelete && <Button variant="ghost" size="sm" icon={Trash2} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => deletePayment(payment)} aria-label="Delete payment" />}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {openMenuId !== null && (() => {
        const menuPayment = payments.find((payment) => payment.id === openMenuId);
        if (!menuPayment) return null;
        return (
          <Modal title="Payment actions" onClose={() => setOpenMenuId(null)}>
            <div className="grid grid-cols-1 gap-2">
              <button type="button" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" onClick={() => { copyPaymentMessage(menuPayment); setOpenMenuId(null); }}>
                <Copy className="size-5" /> Copy message
              </button>
              <button type="button" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" onClick={() => { openWhatsApp(menuPayment); setOpenMenuId(null); }}>
                <MessageCircle className="size-5" /> WhatsApp
              </button>
              <button type="button" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" onClick={() => { openEmail(menuPayment); setOpenMenuId(null); }}>
                <Mail className="size-5" /> Email
              </button>
              {canEdit && (
                <button type="button" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50" onClick={() => { setEditing(menuPayment); setOpenMenuId(null); }}>
                  <Pencil className="size-5" /> Edit payment
                </button>
              )}
              {canDelete && (
                <button type="button" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-rose-600 hover:bg-rose-50" onClick={() => { setOpenMenuId(null); deletePayment(menuPayment); }}>
                  <Trash2 className="size-5" /> Delete payment
                </button>
              )}
            </div>
          </Modal>
        );
      })()}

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
