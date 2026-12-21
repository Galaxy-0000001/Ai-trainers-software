/** All AI trainers. Filter by status, search, and click a trainer to open their details. */
import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, MessageCircle, Phone, Plus, Users } from 'lucide-react';
import TrainerStatusBadge from '../../components/TrainerStatusBadge';
import Alert from '../../components/ui/Alert';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Loader from '../../components/ui/Loader';
import PageHeader from '../../components/ui/PageHeader';
import SearchInput from '../../components/ui/SearchInput';
import Modal from '../../components/ui/Modal';
import { trainersApi } from '../../api/trainersApi';
import { paymentsApi } from '../../api/paymentsApi';
import CommissionStatus from '../../features/payments/CommissionStatus';
import PaymentDetails from '../../features/payments/PaymentDetails';
import { formatCheckInDate, formatCurrency, formatDate, formatDateTime, formatMoney, formatNumber, ordinal } from '../../utils/format';
import { useDebounced } from '../../hooks/useDebounced';
import { useFetch } from '../../hooks/useFetch';
import { TRAINER_STATUSES } from '../../utils/constants';

const STATUS_FILTERS = [{ value: '', label: 'All statuses' }, ...TRAINER_STATUSES];
const PAYMENT_STATUS_FILTERS = [
  { value: '', label: 'All payments' },
  { value: 'waiting', label: 'Waiting payment' },
  { value: 'received', label: 'Received' },
  { value: 'no_payment', label: 'No payment' },
];

function whatsappUrl(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return null;
  if (digits.length === 10) digits = `91${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent('Hello')}`;
}

function PaymentStatusBadge({ status }) {
  if (status === 'waiting') return <Badge tone="amber">Waiting payment</Badge>;
  if (status === 'received') return <Badge tone="emerald">Received</Badge>;
  return <Badge tone="slate">No payment</Badge>;
}

function AmountCell({ value, currency }) {
  if (value === null) return <span className="text-slate-400">—</span>;
  return <span className="font-semibold text-slate-900">{formatCurrency(value, currency)}</span>;
}

export default function TrainerListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [checkIns, setCheckIns] = useState({});
  const [paymentHistory, setPaymentHistory] = useState({});
  const [paymentLoading, setPaymentLoading] = useState({});
  const [paymentError, setPaymentError] = useState({});
  const [viewingPayment, setViewingPayment] = useState(null);
  const query = useDebounced(search.trim());
  const { data: trainers, loading, error } = useFetch(
    () => trainersApi.list({ search: query, status, paymentStatus }),
    [query, status, paymentStatus],
  );

  const openTrainer = (trainer) => navigate(`/admin/trainers/${trainer.id}`);

  function checkInValues(trainer) {
    return checkIns[trainer.id] ?? {
      number: trainer.checkInNumber ?? '',
      status: trainer.checkInStatus ?? 'pending',
      date: trainer.checkInDate ?? '',
    };
  }

  async function updateCheckIn(trainer, field, value) {
    const previous = checkInValues(trainer);
    const next = {
      ...previous,
      [field]: value,
    };
    setCheckIns((current) => ({ ...current, [trainer.id]: next }));

    try {
      await trainersApi.updateCheckIn(trainer.id, {
        checkInNumber: next.number === '' ? null : Number(next.number),
        checkInStatus: next.status,
        checkInDate: next.date === '' ? null : next.date,
      });
    } catch (updateError) {
      setCheckIns((current) => ({ ...current, [trainer.id]: previous }));
      window.alert(updateError.message);
    }
  }

  async function togglePaymentHistory(trainer) {
    if (expanded === trainer.id) {
      setExpanded(null);
      return;
    }

    setExpanded(trainer.id);
    if (paymentHistory[trainer.id]) return;

    setPaymentLoading((current) => ({ ...current, [trainer.id]: true }));
    setPaymentError((current) => ({ ...current, [trainer.id]: '' }));
    try {
      const data = await paymentsApi.list(trainer.id);
      setPaymentHistory((current) => ({ ...current, [trainer.id]: data.payments }));
    } catch (error) {
      setPaymentError((current) => ({ ...current, [trainer.id]: error.message }));
    } finally {
      setPaymentLoading((current) => ({ ...current, [trainer.id]: false }));
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <PageHeader
        title="AI Trainers"
        description={trainers ? `${trainers.length} trainer${trainers.length === 1 ? '' : 's'}` : ' '}
        actions={
          <Button icon={Plus} to="/admin/trainers/new">
            Add AI trainer
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Search ID, name, mobile or email" />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter by status"
          className="rounded-lg border-0 bg-white py-2.5 pr-8 pl-3 text-sm shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600 focus:outline-none sm:w-64"
        >
          {STATUS_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(event) => setPaymentStatus(event.target.value)}
          aria-label="Filter by payment status"
          className="rounded-lg border-0 bg-white py-2.5 pr-8 pl-3 text-sm shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600 focus:outline-none sm:w-52"
        >
          {PAYMENT_STATUS_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {error && <Alert>{error.message}</Alert>}
      {loading && !trainers && <Loader />}

      {trainers && trainers.length === 0 && (
        <Card>
          <EmptyState title={query || status || paymentStatus ? 'No trainers match' : 'No AI trainers yet'} icon={Users}>
            {!query && !status && !paymentStatus && 'Click "Add AI trainer" to add the first one.'}
          </EmptyState>
        </Card>
      )}

      {trainers && trainers.length > 0 && (
        <>
          {/* Phone: tappable cards */}
          <div className="grid grid-cols-1 gap-3 px-1 md:hidden">
            {trainers.map((trainer) => (
              <div
                key={trainer.id}
                role="link"
                tabIndex={0}
                onClick={() => openTrainer(trainer)}
                onKeyDown={(event) => event.key === 'Enter' && openTrainer(trainer)}
                className="w-full rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-sm active:bg-slate-50"
              >
                <div className="flex items-start gap-3">
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-base font-bold text-white">
                    {trainer.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-bold text-slate-900">{trainer.name}</p>
                      <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-600">
                        {trainer.trainerCode}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <a
                        href={`tel:${trainer.phone}`}
                        onClick={(event) => event.stopPropagation()}
                        className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600"
                      >
                        <Phone className="size-3.5" /> {trainer.phone}
                      </a>
                      {whatsappUrl(trainer.phone) && (
                        <a
                          href={whatsappUrl(trainer.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          aria-label={`Open WhatsApp chat for ${trainer.name}`}
                          title="WhatsApp"
                          className="grid size-7 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
                        >
                          <MessageCircle className="size-4" />
                        </a>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <TrainerStatusBadge status={trainer.status} />
                      <PaymentStatusBadge status={trainer.lastPaymentStatus} />
                    </div>
                  </div>
                </div>

                <div className="mt-3 border-t border-slate-100 pt-3">
                  <div
                    className="grid grid-cols-[48px_64px_1fr] items-center gap-1.5"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <select
                      value={checkInValues(trainer).number}
                      onChange={(event) => updateCheckIn(trainer, 'number', event.target.value)}
                      aria-label={`Check-in number for ${trainer.name}`}
                      className="w-12 min-w-0 rounded-lg border-0 bg-slate-50 py-2 px-1 text-sm text-slate-700 shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="">Select</option>
                      {Array.from({ length: 100 }, (_, index) => index + 1).map((number) => (
                        <option key={number} value={number}>{number}</option>
                      ))}
                    </select>
                    <input
                      value="Check-in"
                      readOnly
                      aria-label={`Check-in label for ${trainer.name}`}
                      className="w-16 min-w-0 rounded-lg border-0 bg-slate-100 px-1 text-center text-sm font-medium text-slate-600 ring-1 ring-slate-200"
                    />
                    <select
                      value={checkInValues(trainer).status}
                      onChange={(event) => updateCheckIn(trainer, 'status', event.target.value)}
                      aria-label={`Check-in status for ${trainer.name}`}
                      className="w-20 min-w-0 rounded-lg border-0 bg-white py-2 px-1 text-sm text-slate-700 shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
                    >
                      <option value="done">Done</option>
                      <option value="pending">Pending</option>
                    </select>
                  </div>
                  <div
                    className="mt-1.5 grid grid-cols-[112px_1fr] items-center gap-1.5"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <input
                      type="date"
                      value={checkInValues(trainer).date}
                      onChange={(event) => updateCheckIn(trainer, 'date', event.target.value)}
                      aria-label={`Check-in date for ${trainer.name}`}
                      className="w-28 min-w-0 rounded-lg border-0 bg-white py-2 px-1 text-sm text-slate-700 shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
                    />
                    <span className="flex w-16 items-center justify-center rounded-lg bg-slate-100 px-1 text-sm font-medium text-slate-600 ring-1 ring-slate-200">
                      {formatCheckInDate(checkInValues(trainer).date)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: table, click a row to open */}
          <Card flush className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th aria-label="Expand payment history" />
                    <th>ID</th>
                    <th>Name</th>
                    <th>Mobile no.</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Check-in</th>
                  </tr>
                </thead>
                <tbody>
                  {trainers.map((trainer) => (
                    <Fragment key={trainer.id}>
                      <tr
                        className="transition hover:bg-indigo-50/50"
                      >
                        <td>
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={expanded === trainer.id ? ChevronDown : ChevronRight}
                            onClick={() => togglePaymentHistory(trainer)}
                            aria-label={expanded === trainer.id ? 'Hide payments' : 'Show payments'}
                          />
                        </td>
                        <td className="font-mono text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => openTrainer(trainer)}
                            className="cursor-pointer font-semibold text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-500 hover:decoration-indigo-500"
                          >
                            {trainer.trainerCode}
                          </button>
                        </td>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="grid size-8 place-items-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-700">
                              {trainer.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold text-slate-900">{trainer.name}</span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <a
                              href={`tel:${trainer.phone}`}
                              onClick={(event) => event.stopPropagation()}
                              className="font-medium text-indigo-600"
                            >
                              {trainer.phone}
                            </a>
                            {whatsappUrl(trainer.phone) && (
                              <a
                                href={whatsappUrl(trainer.phone)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(event) => event.stopPropagation()}
                                aria-label={`Open WhatsApp chat for ${trainer.name}`}
                                title="WhatsApp"
                                className="grid size-7 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
                              >
                                <MessageCircle className="size-4" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td>
                          <TrainerStatusBadge status={trainer.status} />
                        </td>
                        <td>
                          <PaymentStatusBadge status={trainer.lastPaymentStatus} />
                        </td>
                        <td onClick={(event) => event.stopPropagation()}>
                          <div className="flex items-center gap-2">
                            <select
                              value={checkInValues(trainer).number}
                              onChange={(event) => updateCheckIn(trainer, 'number', event.target.value)}
                              aria-label={`Check-in number for ${trainer.name}`}
                              className="w-12 rounded-lg border-0 bg-slate-50 py-2 px-1 text-sm text-slate-700 shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
                            >
                              <option value="">Select</option>
                              {Array.from({ length: 100 }, (_, index) => index + 1).map((number) => (
                                <option key={number} value={number}>{number}</option>
                              ))}
                            </select>
                            <input
                              value="Check-in"
                              readOnly
                              aria-label={`Check-in label for ${trainer.name}`}
                              className="w-16 rounded-lg border-0 bg-slate-100 py-2 px-1 text-center text-sm font-medium text-slate-600 ring-1 ring-slate-200"
                            />
                            <select
                              value={checkInValues(trainer).status}
                              onChange={(event) => updateCheckIn(trainer, 'status', event.target.value)}
                              aria-label={`Check-in status for ${trainer.name}`}
                              className="w-20 rounded-lg border-0 bg-white py-2 px-1 text-sm text-slate-700 shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
                            >
                              <option value="done">Done</option>
                              <option value="pending">Pending</option>
                            </select>
                            <input
                              type="date"
                              value={checkInValues(trainer).date}
                              onChange={(event) => updateCheckIn(trainer, 'date', event.target.value)}
                              aria-label={`Check-in date for ${trainer.name}`}
                              className="w-28 rounded-lg border-0 bg-white py-2 px-1 text-sm text-slate-700 shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
                            />
                            <span className="w-20 rounded-lg bg-slate-100 py-2 text-center text-sm font-medium text-slate-600 ring-1 ring-slate-200">
                              {formatCheckInDate(checkInValues(trainer).date)}
                            </span>
                          </div>
                        </td>
                      </tr>
                      {expanded === trainer.id && (
                        <tr>
                          <td colSpan={7} className="whitespace-normal bg-slate-50/70 px-5 py-4">
                            {paymentLoading[trainer.id] && <Loader />}
                            {paymentError[trainer.id] && <Alert>{paymentError[trainer.id]}</Alert>}
                            {!paymentLoading[trainer.id] && !paymentError[trainer.id] && (
                              paymentHistory[trainer.id]?.length > 0 ? (
                                <div className="max-w-full overflow-x-auto">
                                  <table className="data-table min-w-max">
                                    <thead>
                                      <tr>
                                        <th>Payment</th>
                                        <th>Entered on</th>
                                        <th className="num">USD amount</th>
                                        <th className="num">INR amount</th>
                                        <th className="num">Paid tasks</th>
                                        <th className="num">Received in bank</th>
                                        <th>Payment status</th>
                                        <th>Commission</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {paymentHistory[trainer.id].map((payment) => (
                                        <tr
                                          key={payment.id}
                                          className="cursor-pointer hover:bg-indigo-50/40"
                                          onClick={() => setViewingPayment(payment)}
                                        >
                                          <td>
                                            <Badge tone={payment.number === 1 ? 'violet' : 'indigo'}>
                                              {ordinal(payment.number)} payment
                                            </Badge>
                                          </td>
                                          <td className="text-slate-600">{formatDateTime(payment.createdAt)}</td>
                                          <td className="num">
                                            <AmountCell value={payment.withdrawalAmountUsd} currency="USD" />
                                          </td>
                                          <td className="num">
                                            <AmountCell value={payment.withdrawalAmount} currency="INR" />
                                          </td>
                                          <td className="num">
                                            {payment.tasksPaid === null ? '—' : formatNumber(payment.tasksPaid)}
                                          </td>
                                          <td className="num">
                                            <p className="font-semibold text-emerald-700">{formatMoney(payment.receivedAmount)}</p>
                                            {payment.receivedDate && (
                                              <p className="text-xs text-slate-500">{formatDate(payment.receivedDate)}</p>
                                            )}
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
                                              {payment.commissionPaid && (
                                                <span className="tabular-nums">{formatMoney(payment.commissionAmount)}</span>
                                              )}
                                            </div>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              ) : (
                                <p className="text-sm text-slate-500">No payments recorded.</p>
                              )
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {viewingPayment && (
        <Modal title="Payment details" size="lg" onClose={() => setViewingPayment(null)}>
          <PaymentDetails
            payment={viewingPayment}
            canEdit={false}
            readOnly
            onClose={() => setViewingPayment(null)}
          />
        </Modal>
      )}
    </div>
  );
}
