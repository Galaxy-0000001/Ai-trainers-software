/** Popup with everything about one payment: amounts in $ and ₹, bank, commission, notes. */
import { CalendarClock, CalendarDays, CircleCheckBig, HandCoins, Image as ImageIcon, Landmark, Mail, MessageCircle, NotebookPen, Pencil } from 'lucide-react';
import { useEffect, useState } from 'react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { paymentsApi } from '../../api/paymentsApi';
import { cn } from '../../utils/cn';
import { formatCurrency, formatDate, formatDateTime, formatMoney, formatNumber, ordinal, today } from '../../utils/format';
import { renderWhatsappTemplate } from '../../utils/format';
import { whatsappTemplatesApi } from '../../api/whatsappTemplatesApi';
import { useFetch } from '../../hooks/useFetch';
import CommissionStatus from './CommissionStatus';
import { getWorkStatusLabel, getWorkStatusTone } from './workStatus';

function Detail({ icon: Icon, label, tone, children }) {
  return (
    <div className="flex gap-3 rounded-xl border border-slate-200 p-4">
      <div className={cn('grid size-9 shrink-0 place-items-center rounded-lg', tone)}>
        <Icon className="size-4" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <div className="mt-0.5 text-sm text-slate-900">{children}</div>
      </div>
    </div>
  );
}

function FormFieldForReceivedDate({ paymentId, value, disabled, onChange }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`receivedDate-${paymentId}`} className="text-sm font-medium text-slate-700">
        Payment received date
      </label>
      <input
        id={`receivedDate-${paymentId}`}
        type="date"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="block w-full rounded-lg border-0 bg-white px-3 py-1.5 text-sm ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600 focus:outline-none"
      />
    </div>
  );
}

export default function PaymentDetails({ payment, trainer, canEdit, onEdit, onClose, readOnly = false, onReceivedChange }) {
  const [attachmentData, setAttachmentData] = useState('');
  const [attachmentLoading, setAttachmentLoading] = useState(false);
  const [attachmentError, setAttachmentError] = useState('');
  const [receivedInBankChecked, setReceivedInBankChecked] = useState(
    payment.receivedAmount !== null && payment.receivedAmount !== undefined,
  );
  const [receivedAmount, setReceivedAmount] = useState(payment.receivedAmount ?? '');
  const [receivedDate, setReceivedDate] = useState(payment.receivedDate ?? today());
  const [savingReceived, setSavingReceived] = useState(false);
  const [toast, setToast] = useState('');
  const notificationKey = `payment_notification_${payment.id}`;
  const [notificationSent, setNotificationSent] = useState(
    () => localStorage.getItem(notificationKey) === 'sent',
  );
  const { data: templates } = useFetch(() => whatsappTemplatesApi.list(), []);

  useEffect(() => {
    let active = true;
    if (!payment.hasAttachment) {
      setAttachmentData('');
      setAttachmentLoading(false);
      setAttachmentError('');
      return () => {
        active = false;
      };
    }

    setAttachmentLoading(true);
    paymentsApi
      .getAttachment(payment.trainerId, payment.id)
      .then(({ dataUrl }) => {
        if (active) setAttachmentData(dataUrl);
      })
      .catch((error) => {
        if (active) setAttachmentError(error.message);
      })
      .finally(() => {
        if (active) setAttachmentLoading(false);
      });

    return () => {
      active = false;
    };
  }, [payment.hasAttachment, payment.id, payment.trainerId]);

  useEffect(() => {
    const isReceived = payment.receivedAmount !== null && payment.receivedAmount !== undefined;
    setReceivedInBankChecked(isReceived);
    setReceivedAmount(payment.receivedAmount ?? '');
    setReceivedDate(payment.receivedDate ?? today());
  }, [payment.id, payment.receivedAmount, payment.receivedDate, payment.number]);

  const receivedInBank = receivedInBankChecked;
  const fallbackPaymentMessage = trainer
    ? `Hi ${trainer.name}, your ${ordinal(payment.number)} payment of ${formatMoney(receivedAmount)} has been received in our bank on ${formatDate(receivedDate)}. Payment details: ${formatMoney(receivedAmount)} received. Thank you.`
    : `Your ${ordinal(payment.number)} payment of ${formatMoney(receivedAmount)} has been received in our bank on ${formatDate(receivedDate)}. Thank you.`;
  const receivedTemplate = (templates || []).find((item) =>
    item.name?.trim().toLowerCase() === 'payment received',
  ) || (templates || []).find((item) =>
    item.description?.includes('{{name}}')
      && item.description?.includes('{{amount}}')
      && item.description?.includes('{{date}}')
      && item.description?.includes('{{week}}'),
  );
  const week = payment.weekStartDate && payment.weekEndDate
    ? `${formatDate(payment.weekStartDate)} - ${formatDate(payment.weekEndDate)}`
    : 'dates not specified';
  const paymentMessage = receivedTemplate
    ? renderWhatsappTemplate(receivedTemplate.description, {
        name: trainer?.name || 'Trainer',
        week,
        date: formatDate(receivedDate),
        amount: formatMoney(receivedAmount),
        checkInDate: trainer?.checkInDate ? formatDate(trainer.checkInDate) : null,
      })
    : fallbackPaymentMessage;

  function markNotificationSent() {
    localStorage.setItem(notificationKey, 'sent');
    setNotificationSent(true);
  }

  async function saveReceivedInBank() {
    if (receivedInBankChecked && (!receivedAmount || Number(receivedAmount) <= 0)) return;
    setSavingReceived(true);
    try {
      await onReceivedChange?.({
        receivedAmount: receivedInBankChecked ? Number(receivedAmount) : null,
        receivedDate: receivedInBankChecked ? receivedDate : null,
      });
      if (receivedInBankChecked) {
        markNotificationSent();
        setToast('Payment updated and receipt email opened');
        window.location.assign(emailUrl);
      } else {
        setToast('Payment status updated');
      }
    } catch (error) {
      setToast(error?.message || 'Could not update payment');
    } finally {
      setSavingReceived(false);
      window.setTimeout(() => setToast(''), 4000);
    }
  }

  const phoneDigits = String(trainer?.phone || '').replace(/\D/g, '');
  const whatsappPhone = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
  const whatsappUrl = whatsappPhone
    ? `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(paymentMessage)}`
    : null;
  const adminEmail = 'galaxyscript55@gmail.com';
  const recipientEmail = trainer?.email || '';
  const emailUrl = `mailto:${encodeURIComponent(recipientEmail || adminEmail)}?cc=${encodeURIComponent(adminEmail)}&subject=${encodeURIComponent(`Payment receipt - ${ordinal(payment.number)} payment`)}&body=${encodeURIComponent(
    `PAYMENT RECEIPT\n` +
    `============================\n\n` +
    `Name: ${trainer?.name || 'Trainer'}\n` +
    `Payment: ${ordinal(payment.number)} payment\n` +
    `Payment date: ${formatDate(receivedDate)}\n` +
    `Received amount: ${formatMoney(receivedAmount)}\n\n` +
    `Status: Received in bank\n\n` +
    `${paymentMessage}\n\n` +
    `============================\n` +
    `Admin: galaxyscript55@gmail.com`,
  )}`;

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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 px-4 py-3">
        <Badge tone={payment.number === 1 ? 'violet' : 'indigo'} size="lg">
          {ordinal(payment.number)} payment
        </Badge>
        <span className="flex items-center gap-1.5 text-sm text-slate-600">
          <CalendarClock className="size-4" aria-hidden="true" />
          Entered on {formatDateTime(payment.createdAt)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-emerald-900">
          <input
            type="checkbox"
            checked={receivedInBankChecked}
            disabled={readOnly && !canEdit}
            onChange={(event) => setReceivedInBankChecked(event.target.checked)}
            className="size-4 accent-emerald-600"
          />
          Payment received in bank
        </label>

        {receivedInBankChecked && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`receivedAmount-${payment.id}`} className="text-sm font-medium text-slate-700">
                Amount received (INR)
              </label>
              <input
                id={`receivedAmount-${payment.id}`}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={receivedAmount}
                disabled={readOnly && !canEdit}
                onChange={(event) => setReceivedAmount(event.target.value)}
                className="block w-full rounded-lg border-0 bg-white px-3 py-1.5 text-sm ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              />
            </div>
            <FormFieldForReceivedDate
              paymentId={payment.id}
              value={receivedDate}
              disabled={readOnly && !canEdit}
              onChange={setReceivedDate}
            />
          </div>
        )}
        {canEdit && (
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={saveReceivedInBank}
              disabled={savingReceived || (receivedInBankChecked && (!receivedAmount || Number(receivedAmount) <= 0))}
            >
              {savingReceived ? 'Saving…' : receivedInBankChecked ? 'Save & send receipt' : 'Save payment status'}
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Detail icon={CircleCheckBig} label="Total approved tasks" tone="bg-sky-50 text-sky-600">
          <p className="text-base font-bold tabular-nums">{payment.approvedTasks === null ? '—' : formatNumber(payment.approvedTasks)}</p>
        </Detail>
        <Detail icon={CalendarDays} label="Week covered" tone="bg-indigo-50 text-indigo-600">
          <p className="font-semibold">
            {payment.weekStartDate && payment.weekEndDate
              ? `${formatDate(payment.weekStartDate)} to ${formatDate(payment.weekEndDate)}`
              : 'Not specified'}
          </p>
        </Detail>
        <Detail icon={CircleCheckBig} label="Weekly work status" tone="bg-violet-50 text-violet-600">
          <Badge tone={getWorkStatusTone(payment.workStatus)}>{getWorkStatusLabel(payment.workStatus)}</Badge>
        </Detail>
        <Detail icon={CircleCheckBig} label="Approved" tone="bg-sky-50 text-sky-600">
          <p className="font-semibold">
            {payment.approvedTasks === null ? '—' : `${formatNumber(payment.approvedTasks)} tasks`}
          </p>
          <p className="font-semibold">
            {formatCurrency(payment.approvedAmountUsd, 'USD')} · {formatMoney(payment.approvedAmount)}
          </p>
          {payment.approvedExchangeRate && (
            <p className="text-xs text-slate-500">1 USD = {formatMoney(payment.approvedExchangeRate)}</p>
          )}
          <p className="text-xs text-slate-500">
            {payment.approvedDate ? `Approved on ${formatDate(payment.approvedDate)}` : 'Approval date not set'}
          </p>
        </Detail>
        <Detail icon={Landmark} label="Received in bank" tone="bg-emerald-50 text-emerald-600">
          <p className="text-base font-bold text-emerald-700 tabular-nums">{formatMoney(payment.receivedAmount)}</p>
          <p className="text-xs text-slate-500">{payment.receivedDate ? `on ${formatDate(payment.receivedDate)}` : 'Not received yet'}</p>
        </Detail>
        <Detail icon={HandCoins} label="Commission" tone="bg-violet-50 text-violet-600">
          <div className="flex flex-wrap items-center gap-2">
            <CommissionStatus paid={payment.commissionPaid} />
            {payment.commissionPaid && <span className="font-bold tabular-nums">{formatMoney(payment.commissionAmount)}</span>}
            {payment.commissionPercent !== null && <span className="text-xs text-slate-500">{payment.commissionPercent}% of received</span>}
          </div>
          {payment.commissionPaidDate && <p className="mt-1 text-xs text-slate-500">on {formatDate(payment.commissionPaidDate)}</p>}
        </Detail>
        <Detail icon={NotebookPen} label="Notes" tone="bg-amber-50 text-amber-600">
          <p className={cn('break-words whitespace-pre-wrap', !payment.notes && 'text-slate-400')}>{payment.notes || 'No notes'}</p>
        </Detail>
        {payment.hasAttachment && (
          <Detail icon={ImageIcon} label="Payment image" tone="bg-sky-50 text-sky-600">
            {attachmentLoading ? <p className="text-slate-500">Loading image…</p> : null}
            {attachmentError ? <p className="text-rose-600">{attachmentError}</p> : null}
            {attachmentData && <img src={attachmentData} alt="Payment attachment" className="max-h-64 max-w-full rounded-lg object-contain" />}
          </Detail>
        )}
      </div>

      {receivedInBank && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-emerald-900">Payment received in bank</p>
              <p className="mt-1 text-xs text-emerald-700">
                {notificationSent ? 'Trainer notification marked as sent.' : 'Notify the trainer about this payment.'}
              </p>
            </div>
            <Badge tone={notificationSent ? 'emerald' : 'amber'}>
              {notificationSent ? 'Notification sent' : 'Notification pending'}
            </Badge>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {whatsappUrl && (
              <Button
                variant="secondary"
                size="sm"
                icon={MessageCircle}
                to={undefined}
                onClick={() => window.open(whatsappUrl, '_blank', 'noopener,noreferrer')}
              >
                WhatsApp
              </Button>
            )}
            {emailUrl && (
              <Button
                variant="secondary"
                size="sm"
                icon={Mail}
                to={undefined}
                onClick={() => window.location.assign(emailUrl)}
              >
                Email
              </Button>
            )}
            <Button
              size="sm"
              onClick={markNotificationSent}
              disabled={notificationSent}
            >
              {notificationSent ? 'Notified' : 'Mark as notified'}
            </Button>
          </div>
        </div>
      )}

      {!readOnly && (
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          {canEdit && (
            <Button icon={Pencil} onClick={onEdit}>
              Edit payment
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
