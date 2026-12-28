/** All AI trainers. Filter by status, search, and click a trainer to open their details. */
import { Fragment, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, ArrowUpDown, CalendarCheck, CalendarDays, ChevronDown, ChevronRight, CircleCheck, MessageCircle, Phone, Plus, RefreshCw, RotateCcw, Send, SlidersHorizontal, Users } from 'lucide-react';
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
import FormField from '../../components/ui/FormField';
import FormActions from '../../components/ui/FormActions';
import { trainersApi } from '../../api/trainersApi';
import { paymentsApi } from '../../api/paymentsApi';
import { whatsappTemplatesApi } from '../../api/whatsappTemplatesApi';
import CommissionStatus from '../../features/payments/CommissionStatus';
import PaymentDetails from '../../features/payments/PaymentDetails';
import { getWorkStatusLabel, getWorkStatusTone } from '../../features/payments/workStatus';
import { formatCheckInDate, formatCurrency, formatDate, formatMoney, formatNumber, ordinal, renderWhatsappTemplate } from '../../utils/format';
import { useDebounced } from '../../hooks/useDebounced';
import { clearFetchCache, useFetch } from '../../hooks/useFetch';
import { labelOf, TRAINER_STATUSES } from '../../utils/constants';

const STATUS_FILTERS = [{ value: '', label: 'All statuses' }, ...TRAINER_STATUSES];
const PAYMENT_STATUS_FILTERS = [
  { value: '', label: 'All payments' },
  { value: 'waiting', label: 'Waiting payment' },
  { value: 'received', label: 'Received' },
  { value: 'no_payment', label: 'No payment' },
];
const TRAINER_LIST_STATE_KEY = 'ai-trainers-list-state';

function readTrainerListState() {
  try {
    const saved = JSON.parse(localStorage.getItem(TRAINER_LIST_STATE_KEY) || '{}');
    return {
      search: typeof saved.search === 'string' ? saved.search : '',
      status: typeof saved.status === 'string' ? saved.status : '',
      paymentStatus: typeof saved.paymentStatus === 'string' ? saved.paymentStatus : '',
      referralName: typeof saved.referralName === 'string' ? saved.referralName : '',
      weekCovered: ['covered', 'not_covered'].includes(saved.weekCovered) ? saved.weekCovered : '',
      weekStart: typeof saved.weekStart === 'string' ? saved.weekStart : '',
      weekEnd: typeof saved.weekEnd === 'string' ? saved.weekEnd : '',
      sort: saved.sort && typeof saved.sort.key === 'string'
        ? { key: saved.sort.key || null, direction: saved.sort.direction === 'desc' ? 'desc' : 'asc' }
        : { key: null, direction: 'asc' },
      page: Number.isInteger(saved.page) && saved.page > 0 ? saved.page : 1,
      pageSize: [15, 25, 50, 100].includes(saved.pageSize) ? saved.pageSize : 15,
    };
  } catch {
    return {
      search: '',
      status: '',
      paymentStatus: '',
      referralName: '',
      weekCovered: '',
      weekStart: '',
      weekEnd: '',
      sort: { key: null, direction: 'asc' },
      page: 1,
      pageSize: 15,
    };
  }
}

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

function BankPaymentBadge({ trainer }) {
  if (trainer.latestBankReceived !== null && trainer.latestBankReceived !== undefined) {
    return (
      <div>
        <Badge tone="emerald">Received in bank</Badge>
        <p className="mt-1 text-xs font-semibold text-emerald-700">{formatMoney(trainer.latestBankReceived)}</p>
      </div>
    );
  }
  return <Badge tone="amber">Waiting payment</Badge>;
}

function CommissionBadge({ trainer }) {
  if (trainer.latestCommissionPaid) {
    return (
      <div>
        <Badge tone="emerald">Commission paid</Badge>
        {trainer.latestCommissionAmount !== null && (
          <p className="mt-1 text-xs font-semibold text-violet-700">{formatMoney(trainer.latestCommissionAmount)}</p>
        )}
      </div>
    );
  }
  return <Badge tone="amber">Commission pending</Badge>;
}

function SortHeader({ label, sortKey, sort, onSort, className = '' }) {
  const active = sort.key === sortKey;
  const Icon = active ? (sort.direction === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;

  return (
    <th className={className}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="inline-flex items-center gap-1.5 font-semibold"
        aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
      >
        {label}
        <Icon className={`size-3.5 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
      </button>
    </th>
  );
}

function mobileTrainerStage(trainer) {
  if (trainer.lastPaymentStatus === 'no_payment') return 'none';
  if (trainer.latestCommissionPaid) return 'settled';
  if (trainer.latestBankReceived !== null && trainer.latestBankReceived !== undefined) return 'due';
  if (trainer.lastPaymentStatus === 'waiting') return 'waiting';
  return 'none';
}

function WeekCoverageFilter({
  weekCovered,
  setWeekCovered,
  weekStart,
  setWeekStart,
  weekEnd,
  setWeekEnd,
  setStatus,
  setPage,
  mobile = false,
}) {
  const inputClass = mobile
    ? 'h-10 w-full min-w-0 border-0 bg-transparent py-2 pr-2 pl-8 text-sm text-slate-700 focus:ring-0 focus:outline-none'
    : 'h-9 w-full min-w-0 border-0 bg-transparent py-1.5 pr-1 pl-7 text-xs text-slate-700 focus:ring-0 focus:outline-none';

  return (
    <div
      className={mobile
        ? 'grid gap-2 rounded-lg bg-white p-2 ring-1 ring-slate-300'
        : 'flex min-w-[430px] items-center rounded-lg bg-white px-2 shadow-xs ring-1 ring-slate-300 ring-inset'}
      aria-label="Filter by week coverage and dates"
    >
      <select
        value={weekCovered}
        onChange={(event) => {
          const value = event.target.value;
          setWeekCovered(value);
          if (value) setStatus('work_assigned');
          setPage(1);
        }}
        aria-label="Week covered status"
        className={mobile
          ? 'h-10 w-full rounded-md border-0 bg-slate-50 px-3 text-sm text-slate-700 focus:ring-2 focus:ring-indigo-600'
          : 'h-9 w-36 shrink-0 border-0 border-r border-slate-200 bg-transparent pr-2 pl-1 text-xs text-slate-700 focus:ring-0 focus:outline-none'}
      >
        <option value="">All week coverage</option>
        <option value="covered">Week covered</option>
        <option value="not_covered">Not covered</option>
      </select>
      <div className={mobile
        ? 'grid grid-cols-[1fr_auto_1fr] items-center gap-2'
        : 'flex min-w-0 flex-1 items-center gap-1.5 pl-2'}
      >
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Week start date</span>
          <CalendarDays
            className={mobile
              ? 'pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-slate-400'
              : 'pointer-events-none absolute top-1/2 left-1.5 size-3.5 -translate-y-1/2 text-slate-400'}
            aria-hidden="true"
          />
          <input
            type="date"
            value={weekStart}
            onChange={(event) => {
              const value = event.target.value;
              setWeekStart(value);
              if (weekEnd && value > weekEnd) setWeekEnd('');
              if (value) setStatus('work_assigned');
              setPage(1);
            }}
            aria-label="Covered week start date"
            className={inputClass}
          />
        </label>
        <span className="text-xs text-slate-400">to</span>
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Week end date</span>
          <CalendarDays
            className={mobile
              ? 'pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-slate-400'
              : 'pointer-events-none absolute top-1/2 left-1.5 size-3.5 -translate-y-1/2 text-slate-400'}
            aria-hidden="true"
          />
          <input
            type="date"
            value={weekEnd}
            min={weekStart || undefined}
            onChange={(event) => {
              setWeekEnd(event.target.value);
              if (event.target.value) setStatus('work_assigned');
              setPage(1);
            }}
            aria-label="Covered week end date"
            className={inputClass}
          />
        </label>
      </div>
    </div>
  );
}

export default function TrainerListPage() {
  const navigate = useNavigate();
  const initialState = readTrainerListState();
  const [search, setSearch] = useState(initialState.search);
  const [status, setStatus] = useState(
    initialState.weekCovered || (initialState.weekStart && initialState.weekEnd)
      ? 'work_assigned'
      : initialState.status,
  );
  const [paymentStatus, setPaymentStatus] = useState(initialState.paymentStatus);
  const [referralName, setReferralName] = useState(initialState.referralName);
  const [weekCovered, setWeekCovered] = useState(initialState.weekCovered);
  const [weekStart, setWeekStart] = useState(initialState.weekStart);
  const [weekEnd, setWeekEnd] = useState(initialState.weekEnd);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [checkIns, setCheckIns] = useState({});
  const [paymentHistory, setPaymentHistory] = useState({});
  const [paymentLoading, setPaymentLoading] = useState({});
  const [paymentError, setPaymentError] = useState({});
  const [viewingPayment, setViewingPayment] = useState(null);
  const [checkInModal, setCheckInModal] = useState(null);
  const [checkInSaving, setCheckInSaving] = useState(false);
  const [checkInError, setCheckInError] = useState('');
  const [selectedTemplates, setSelectedTemplates] = useState({});
  const [sort, setSort] = useState(initialState.sort);
  const [page, setPage] = useState(initialState.page);
  const [pageSize, setPageSize] = useState(initialState.pageSize);
  const [mobileStage, setMobileStage] = useState('all');
  const query = useDebounced(search.trim());
  const { data: trainers, loading, error, reload: reloadTrainers } = useFetch(
    async () => {
      return trainersApi.list({
        search: query,
        status,
        paymentStatus,
        weekCovered: weekCovered || undefined,
        weekStart: weekStart && weekEnd ? weekStart : undefined,
        weekEnd: weekStart && weekEnd ? weekEnd : undefined,
      });
    },
    [query, status, paymentStatus, weekCovered, weekStart, weekEnd],
    {
      cacheKey: `trainer-list:${query}:${status}:${paymentStatus}:${weekCovered}:${weekStart}:${weekEnd}`,
      ttl: 30000,
    },
  );
  const { data: templates } = useFetch(() => whatsappTemplatesApi.list(), []);

  const hasActiveControls = Boolean(search || status || paymentStatus || referralName || weekCovered || weekStart || weekEnd || sort.key || pageSize !== 15);

  function resetFilters() {
    setSearch('');
    setStatus('');
    setPaymentStatus('');
    setReferralName('');
    setWeekCovered('');
    setWeekStart('');
    setWeekEnd('');
    setSort({ key: null, direction: 'asc' });
    setPage(1);
    setPageSize(15);
    setMobileStage('all');
    localStorage.removeItem(TRAINER_LIST_STATE_KEY);
  }

  async function refreshTrainerList() {
    clearFetchCache();
    await reloadTrainers(true);
  }

  function changeSort(sortKey) {
    setSort((current) => ({
      key: sortKey,
      direction: current.key === sortKey && current.direction === 'asc' ? 'desc' : 'asc',
    }));
    setPage(1);
  }

  const referralOptions = useMemo(() => {
    if (!trainers) return [];
    return [...new Set(
      trainers
        .map((trainer) => trainer.referralName?.trim())
        .filter(Boolean),
    )].sort((first, second) =>
      first.localeCompare(second, undefined, { sensitivity: 'base' }),
    );
  }, [trainers]);

  const filteredTrainers = useMemo(() => {
    if (!trainers || !referralName) return trainers;
    return trainers.filter(
      (trainer) => trainer.referralName?.trim() === referralName,
    );
  }, [trainers, referralName]);

  const sortedTrainers = useMemo(() => {
    if (!filteredTrainers || !sort.key) return filteredTrainers;

    return [...filteredTrainers].sort((first, second) => {
      const getValue = (trainer) => {
        if (sort.key === 'checkInNumber') return checkInValues(trainer).number ?? '';
        if (sort.key === 'checkInStatus') return checkInValues(trainer).status ?? '';
        if (sort.key === 'checkInDate') return checkInValues(trainer).date ?? '';
        if (sort.key === 'latestCommissionPaid') return trainer.latestCommissionPaid ? 1 : 0;
        return trainer[sort.key] ?? '';
      };

      const firstValue = getValue(first);
      const secondValue = getValue(second);
      let comparison;

      if (sort.key === 'checkInNumber') {
        comparison = Number(firstValue || 0) - Number(secondValue || 0);
      } else if (sort.key === 'checkInDate') {
        comparison = String(firstValue).localeCompare(String(secondValue));
      } else if (typeof firstValue === 'number' && typeof secondValue === 'number') {
        comparison = firstValue - secondValue;
      } else {
        comparison = String(firstValue).localeCompare(String(secondValue), undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      }

      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [filteredTrainers, sort, checkIns]);

  const mobileFilteredTrainers = useMemo(() => {
    if (!sortedTrainers) return sortedTrainers;
    if (mobileStage === 'all') return sortedTrainers;
    return sortedTrainers.filter((trainer) => {
      if (mobileStage === 'checkin') {
        return checkInValues(trainer).status === 'pending';
      }
      return mobileTrainerStage(trainer) === mobileStage;
    });
  }, [sortedTrainers, mobileStage, checkIns]);

  const totalPages = sortedTrainers ? Math.max(1, Math.ceil(sortedTrainers.length / pageSize)) : 1;
  const pageStart = (page - 1) * pageSize;
  const visibleTrainers = sortedTrainers?.slice(pageStart, pageStart + pageSize) ?? [];
  const mobileVisibleTrainers = mobileFilteredTrainers?.slice(pageStart, pageStart + pageSize) ?? [];

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  useEffect(() => {
    localStorage.setItem(TRAINER_LIST_STATE_KEY, JSON.stringify({
      search,
      status,
      paymentStatus,
      referralName,
      weekCovered,
      weekStart,
      weekEnd,
      sort,
      page,
      pageSize,
    }));
  }, [search, status, paymentStatus, referralName, weekCovered, weekStart, weekEnd, sort, page, pageSize]);

  const openTrainer = (trainer) => navigate(`/admin/trainers/${trainer.id}`);

  function checkInValues(trainer) {
    return checkIns[trainer.id] ?? {
      number: trainer.checkInNumber ?? '',
      status: trainer.checkInStatus ?? 'pending',
      date: trainer.checkInDate ?? '',
    };
  }

  function sendTemplate(trainer) {
    const phoneDigits = String(trainer.phone || '').replace(/\D/g, '');
    if (!phoneDigits) return;
    const selectedId = selectedTemplates[trainer.id];
    if (!selectedId) return;
    const template = (templates || []).find((item) => item.id === Number(selectedId));
    if (!template) return;

    const checkIn = checkInValues(trainer);
    const week = checkIn.date ? formatDate(checkIn.date) : 'dates not specified';
    const date = trainer.latestBankReceivedDate
      ? formatDate(trainer.latestBankReceivedDate)
      : checkIn.date ? formatDate(checkIn.date) : 'not specified';
    const amount = trainer.latestBankReceived !== null && trainer.latestBankReceived !== undefined
      ? formatMoney(trainer.latestBankReceived)
      : 'not specified';
    const message = renderWhatsappTemplate(template.description, {
      name: trainer.name,
      week,
      date,
      amount,
    });
    const phone = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer',
    );
  }

  function openCheckInModal(trainer) {
    setCheckInError('');
    setCheckInModal({
      trainer,
      values: { ...checkInValues(trainer) },
    });
  }

  function closeCheckInModal() {
    if (checkInSaving) return;
    setCheckInModal(null);
    setCheckInError('');
  }

  function updateCheckInDraft(field, value) {
    setCheckInModal((current) => current && ({
      ...current,
      values: { ...current.values, [field]: value },
    }));
  }

  async function saveCheckIn(event) {
    event.preventDefault();
    if (!checkInModal) return;

    const { trainer, values } = checkInModal;
    setCheckInSaving(true);
    setCheckInError('');

    try {
      await trainersApi.updateCheckIn(trainer.id, {
        checkInNumber: values.number === '' ? null : Number(values.number),
        checkInStatus: values.status,
        checkInDate: values.date === '' ? null : values.date,
      });
      setCheckIns((current) => ({ ...current, [trainer.id]: { ...values } }));
      setCheckInModal(null);
      await refreshTrainerList();
    } catch (updateError) {
      setCheckInError(updateError.message);
    } finally {
      setCheckInSaving(false);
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
    <div className="grid grid-cols-1 gap-5">
      <PageHeader
        title="AI Trainers"
        description={sortedTrainers ? `${sortedTrainers.length} trainer${sortedTrainers.length === 1 ? '' : 's'}` : ' '}
        actions={
          <Button icon={Plus} to="/admin/trainers/new">
            Add AI trainer
          </Button>
        }
      />

      <div className="hidden flex-col gap-3 md:flex md:flex-row md:items-center">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search ID, name, mobile or email"
        />
        <select
          value={status}
          onChange={(event) => {
            const value = event.target.value;
            setStatus(value);
            if ((weekCovered || weekStart || weekEnd) && value !== 'work_assigned') {
              setWeekCovered('');
              setWeekStart('');
              setWeekEnd('');
            }
            setPage(1);
          }}
          aria-label="Filter by status"
          className="rounded-lg border-0 bg-white py-1.5 pr-8 pl-3 text-sm shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600 focus:outline-none sm:w-64"
        >
          {STATUS_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(event) => {
            setPaymentStatus(event.target.value);
            setPage(1);
          }}
          aria-label="Filter by payment status"
          className="rounded-lg border-0 bg-white py-1.5 pr-8 pl-3 text-sm shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600 focus:outline-none sm:w-52"
        >
          {PAYMENT_STATUS_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <WeekCoverageFilter
          weekCovered={weekCovered}
          setWeekCovered={setWeekCovered}
          weekStart={weekStart}
          setWeekStart={setWeekStart}
          weekEnd={weekEnd}
          setWeekEnd={setWeekEnd}
          setStatus={setStatus}
          setPage={setPage}
        />
        <select
          value={referralName}
          onChange={(event) => {
            setReferralName(event.target.value);
            setPage(1);
          }}
          aria-label="Filter by referral name"
          className="rounded-lg border-0 bg-white py-1.5 pr-8 pl-3 text-sm shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600 focus:outline-none sm:w-52"
        >
          <option value="">All referrals</option>
          {referralOptions.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <select
          value={sort.key || ''}
          onChange={(event) => {
            setSort({ key: event.target.value || null, direction: 'asc' });
            setPage(1);
          }}
          aria-label="Sort trainers"
          className="rounded-lg border-0 bg-white py-1.5 pr-8 pl-3 text-sm shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600 focus:outline-none sm:w-40"
        >
          <option value="">Sort: None</option>
          <option value="trainerCode">Sort: ID</option>
          <option value="name">Sort: Name</option>
          <option value="phone">Sort: Mobile</option>
          <option value="status">Sort: Status</option>
          <option value="latestBankReceived">Sort: Bank payment</option>
          <option value="latestCommissionPaid">Sort: Commission</option>
          <option value="checkInNumber">Sort: Check-in</option>
        </select>
        {sort.key && (
          <Button
            variant="ghost"
            size="sm"
            icon={sort.direction === 'asc' ? ArrowUp : ArrowDown}
            onClick={() => setSort((current) => ({
              ...current,
              direction: current.direction === 'asc' ? 'desc' : 'asc',
            }))}
            aria-label={`Sort ${sort.direction === 'asc' ? 'descending' : 'ascending'}`}
          />
        )}
        {hasActiveControls && (
          <Button
            variant="secondary"
            size="sm"
            icon={RotateCcw}
            onClick={resetFilters}
          >
            Reset
          </Button>
        )}
        <label className="flex items-center gap-2 text-sm text-slate-600 sm:ml-auto">
          Show
          <select
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPage(1);
            }}
            aria-label="Rows per page"
            className="rounded-lg border-0 bg-white py-1.5 pr-8 pl-3 text-sm shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600 focus:outline-none"
          >
            {[15, 25, 50, 100].map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 md:hidden">
        <div className="flex gap-2">
          <div className="min-w-0 flex-1">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Name, phone, email or ID"
            />
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="size-10 px-0"
            onClick={() => setMobileFiltersOpen(true)}
            aria-label="Open trainer filters"
            title="Filter and sort"
          >
            <SlidersHorizontal className="size-5" aria-hidden="true" />
          </Button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Payment stage">
          {[
            ['all', 'All'],
            ['waiting', 'Waiting'],
            ['due', 'Commission due'],
            ['settled', 'Settled'],
            ['checkin', 'Check-in due'],
            ['none', 'No payment'],
          ].map(([stage, label]) => {
            const count = stage === 'all'
              ? sortedTrainers?.length ?? 0
              : stage === 'checkin'
                ? sortedTrainers?.filter((trainer) => checkInValues(trainer).status === 'pending').length ?? 0
                : sortedTrainers?.filter((trainer) => mobileTrainerStage(trainer) === stage).length ?? 0;
            return (
              <button
                key={stage}
                type="button"
                onClick={() => {
                  setMobileStage(stage);
                  setPage(1);
                }}
                aria-pressed={mobileStage === stage}
                className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold ${
                  mobileStage === stage
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {label} <span className={mobileStage === stage ? 'text-white' : 'text-slate-900'}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {mobileFiltersOpen && (
        <Modal title="Filter and sort trainers" onClose={() => setMobileFiltersOpen(false)}>
          <div className="grid grid-cols-1 gap-4">
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Status
              <select
                value={status}
                onChange={(event) => {
                  const value = event.target.value;
                  setStatus(value);
                  if ((weekCovered || weekStart || weekEnd) && value !== 'work_assigned') {
                    setWeekCovered('');
                    setWeekStart('');
                    setWeekEnd('');
                  }
                  setPage(1);
                }}
                className="rounded-lg border-0 bg-white py-2 px-3 ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
              >
                {STATUS_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Payment status
              <select
                value={paymentStatus}
                onChange={(event) => {
                  setPaymentStatus(event.target.value);
                  setPage(1);
                }}
                className="rounded-lg border-0 bg-white py-2 px-3 ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
              >
                {PAYMENT_STATUS_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Referral
              <select
                value={referralName}
                onChange={(event) => {
                  setReferralName(event.target.value);
                  setPage(1);
                }}
                className="rounded-lg border-0 bg-white py-2 px-3 ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
              >
                <option value="">All referrals</option>
                {referralOptions.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </label>
            <div className="grid gap-1.5">
              <span className="text-sm font-medium text-slate-700">Week covered</span>
              <WeekCoverageFilter
                weekCovered={weekCovered}
                setWeekCovered={setWeekCovered}
                weekStart={weekStart}
                setWeekStart={setWeekStart}
                weekEnd={weekEnd}
                setWeekEnd={setWeekEnd}
                setStatus={setStatus}
                setPage={setPage}
                mobile
              />
            </div>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Sort
              <select
                value={sort.key || ''}
                onChange={(event) => {
                  setSort({ key: event.target.value || null, direction: 'asc' });
                  setPage(1);
                }}
                className="rounded-lg border-0 bg-white py-2 px-3 ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
              >
                <option value="">Sort: None</option>
                <option value="trainerCode">Sort: ID</option>
                <option value="name">Sort: Name</option>
                <option value="phone">Sort: Mobile</option>
                <option value="status">Sort: Status</option>
                <option value="latestBankReceived">Sort: Bank payment</option>
                <option value="latestCommissionPaid">Sort: Commission</option>
                <option value="checkInNumber">Sort: Check-in</option>
              </select>
            </label>
            {sort.key && (
              <Button
                variant="secondary"
                onClick={() => setSort((current) => ({
                  ...current,
                  direction: current.direction === 'asc' ? 'desc' : 'asc',
                }))}
              >
                Sort {sort.direction === 'asc' ? 'descending' : 'ascending'}
              </Button>
            )}
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button
                variant="secondary"
                icon={RotateCcw}
                onClick={() => {
                  resetFilters();
                  setMobileStage('all');
                }}
              >
                Reset
              </Button>
              <Button onClick={() => setMobileFiltersOpen(false)}>Show trainers</Button>
            </div>
          </div>
        </Modal>
      )}

      {sortedTrainers && sortedTrainers.length > 0 && (
        <div className="sticky top-14 z-20 flex items-center justify-between gap-1 bg-white py-1 lg:top-0">
          <div className="flex items-center gap-1">
            <p className="text-xs text-slate-500">
              Showing {pageStart + 1}-{Math.min(pageStart + pageSize, sortedTrainers.length)} of {sortedTrainers.length}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="px-1.5"
              onClick={refreshTrainerList}
              disabled={loading}
              aria-label="Refresh trainer list"
              title="Refresh and clear cache"
            >
              <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </Button>
          </div>
          <div className="ml-auto flex items-center gap-0">
            <Button
              variant="ghost"
              size="sm"
              className="px-1"
              disabled={page === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </Button>
            {Array.from({ length: totalPages }, (_, index) => index + 1)
              .filter((number) => number === 1 || number === totalPages || Math.abs(number - page) <= 1)
              .map((number, index, numbers) => (
                <Fragment key={number}>
                  {index > 0 && number - numbers[index - 1] > 1 && (
                    <span className="px-1 text-sm text-slate-400">…</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setPage(number)}
                    aria-current={page === number ? 'page' : undefined}
                    className={`grid size-8 cursor-pointer place-items-center rounded-full text-sm font-semibold transition ${
                      page === number
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {number}
                  </button>
                </Fragment>
              ))}
            <Button
              variant="ghost"
              size="sm"
              className="px-1"
              disabled={page === totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {error && <Alert>{error.message}</Alert>}
      {loading && !trainers && <Loader />}

      {sortedTrainers && sortedTrainers.length === 0 && (
        <Card>
          <EmptyState title={query || status || paymentStatus || referralName ? 'No trainers match' : 'No AI trainers yet'} icon={Users}>
            {!query && !status && !paymentStatus && !referralName && 'Click "Add AI trainer" to add the first one.'}
          </EmptyState>
        </Card>
      )}

      {sortedTrainers && sortedTrainers.length > 0 && (
        <>
          {/* Phone: tappable cards */}
          <div className="grid grid-cols-1 md:hidden">
            {mobileVisibleTrainers.map((trainer) => {
              const stage = mobileTrainerStage(trainer);
              const checkIn = checkInValues(trainer);
              const statusText = stage === 'settled'
                ? 'Settled'
                : stage === 'due'
                  ? 'Commission due'
                  : stage === 'waiting'
                    ? 'Waiting for payment'
                    : 'No payment yet';
              return (
                <div
                  key={trainer.id}
                  role="link"
                  tabIndex={0}
                  onClick={() => openTrainer(trainer)}
                  onKeyDown={(event) => event.key === 'Enter' && openTrainer(trainer)}
                  className="relative grid grid-cols-1 border-t border-slate-200 px-4 py-3.5 text-left first:border-t-0"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="truncate text-[19px] leading-tight font-semibold text-slate-900">
                        <span className="mr-1.5 text-[16px] font-semibold text-slate-500">ID {trainer.trainerCode}</span>
                        {trainer.name}
                      </h3>
                    </div>
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[13px] leading-tight">
                    <p className="col-span-2 font-semibold text-slate-700">
                      {labelOf(TRAINER_STATUSES, trainer.status)}
                    </p>
                    <div className="min-w-0">
                      <p className="text-slate-500">Received in bank</p>
                      <p className="truncate font-semibold tabular-nums text-emerald-700">
                        {formatMoney(trainer.latestBankReceived)}
                      </p>
                    </div>
                    <div className="min-w-0 text-right">
                      <p className="text-slate-500">Commission paid</p>
                      <p className="truncate font-semibold tabular-nums text-violet-700">
                        {formatMoney(trainer.latestCommissionPaid ? trainer.latestCommissionAmount : null)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 grid grid-cols-4 gap-[3px]" aria-label={statusText}>
                    {[0, 1, 2, 3].map((index) => {
                      const complete = stage === 'settled' || index < (
                        stage === 'due' ? 3 : stage === 'waiting' ? 2 : stage === 'none' ? 0 : 0
                      );
                      const current = stage === 'waiting' && index === 1 || stage === 'due' && index === 2;
                      return (
                        <span
                          key={index}
                          className={`h-[5px] rounded-full ${
                            stage === 'settled'
                              ? 'bg-emerald-500'
                              : complete
                                ? 'bg-indigo-500'
                                : current
                                  ? 'bg-amber-400'
                                  : 'bg-slate-200'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="mt-1 flex items-center" onClick={(event) => event.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => openCheckInModal(trainer)}
                      className="flex min-h-9 items-center gap-1.5 rounded-xl px-2 text-[15px] font-medium text-slate-600"
                      aria-label={`Open check-in for ${trainer.name}`}
                    >
                      {checkIn.status === 'done'
                        ? <CircleCheck className="size-5 text-emerald-600" aria-hidden="true" />
                        : <CalendarCheck className="size-5 text-amber-600" aria-hidden="true" />}
                      Check-in {checkIn.number || '—'} {checkIn.status === 'done' ? 'done' : 'due'}
                      {checkIn.date ? `, ${formatCheckInDate(checkIn.date)}` : ''}
                    </button>
                    <a
                      href={`tel:${trainer.phone}`}
                      className="ml-auto grid size-10 place-items-center rounded-full text-indigo-600"
                      aria-label={`Call ${trainer.name}`}
                    >
                      <Phone className="size-5" />
                    </a>
                    {whatsappUrl(trainer.phone) && (
                      <a
                        href={whatsappUrl(trainer.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="grid size-10 place-items-center rounded-full text-indigo-600"
                        aria-label={`Message ${trainer.name}`}
                      >
                        <MessageCircle className="size-5" />
                      </a>
                    )}
                  </div>
                  <div className="mt-1 px-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-600">Week covered: </span>
                    {trainer.latestWeekStartDate && trainer.latestWeekEndDate
                      ? `${formatDate(trainer.latestWeekStartDate)} to ${formatDate(trainer.latestWeekEndDate)}`
                      : 'Not covered'}
                    {trainer.latestWorkStatus && (
                      <span className="mt-1 block">
                        <Badge tone={getWorkStatusTone(trainer.latestWorkStatus)}>
                          {getWorkStatusLabel(trainer.latestWorkStatus)}
                        </Badge>
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-2" onClick={(event) => event.stopPropagation()}>
                    <select
                      value={selectedTemplates[trainer.id] || ''}
                      onChange={(event) => setSelectedTemplates((current) => ({
                        ...current,
                        [trainer.id]: event.target.value,
                      }))}
                      className="h-9 min-w-0 flex-1 rounded-lg border-0 bg-white px-2 text-xs font-medium text-slate-700 ring-1 ring-slate-300 focus:ring-2 focus:ring-indigo-600"
                      aria-label={`Select WhatsApp template for ${trainer.name}`}
                    >
                      <option value="">Select template</option>
                      {(templates || []).map((template) => (
                        <option key={template.id} value={template.id}>{template.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => sendTemplate(trainer)}
                      disabled={!whatsappUrl(trainer.phone) || !selectedTemplates[trainer.id]}
                      className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-600 text-white shadow-sm transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={`Send WhatsApp template to ${trainer.name}`}
                      title="Send"
                    >
                      <Send className="size-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop: table, click a row to open */}
          <Card flush className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th aria-label="Expand payment history" />
                    <SortHeader label="ID" sortKey="trainerCode" sort={sort} onSort={changeSort} />
                    <SortHeader label="Name" sortKey="name" sort={sort} onSort={changeSort} />
                    <SortHeader label="Mobile no." sortKey="phone" sort={sort} onSort={changeSort} />
                    <SortHeader label="Status" sortKey="status" sort={sort} onSort={changeSort} />
                    <SortHeader label="Bank payment" sortKey="latestBankReceived" sort={sort} onSort={changeSort} />
                    <SortHeader label="Commission" sortKey="latestCommissionPaid" sort={sort} onSort={changeSort} />
                    <SortHeader label="Check-in" sortKey="checkInNumber" sort={sort} onSort={changeSort} />
                    <th>Week covered</th>
                    <th>Template</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTrainers.map((trainer) => (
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
                            <div className="grid size-5 place-items-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-700">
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
                          <BankPaymentBadge trainer={trainer} />
                        </td>
                        <td>
                          <CommissionBadge trainer={trainer} />
                        </td>
                        <td onClick={(event) => event.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => openCheckInModal(trainer)}
                            className="flex min-w-28 items-center gap-2 rounded-lg bg-slate-100 py-2 px-3 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200"
                            aria-label={`Open check-in for ${trainer.name}`}
                          >
                            {checkInValues(trainer).status === 'done'
                              ? <CircleCheck className="size-4 text-emerald-600" />
                              : <CalendarCheck className="size-4 text-amber-600" />}
                            <span>{checkInValues(trainer).number ? `Check-in ${checkInValues(trainer).number}` : 'Check-in'}</span>
                            <span className="text-slate-500">{formatCheckInDate(checkInValues(trainer).date)}</span>
                          </button>
                        </td>
                        <td className="text-xs text-slate-600">
                          <p className="whitespace-nowrap">
                            {trainer.latestWeekStartDate && trainer.latestWeekEndDate
                              ? `${formatDate(trainer.latestWeekStartDate)} to ${formatDate(trainer.latestWeekEndDate)}`
                              : <span className="font-medium text-amber-700">Not covered</span>}
                          </p>
                          {trainer.latestWorkStatus && (
                            <p className="mt-1">
                              <Badge tone={getWorkStatusTone(trainer.latestWorkStatus)}>
                                {getWorkStatusLabel(trainer.latestWorkStatus)}
                              </Badge>
                            </p>
                          )}
                        </td>
                        <td onClick={(event) => event.stopPropagation()}>
                          <div className="flex min-w-52 items-center gap-2">
                            <select
                              value={selectedTemplates[trainer.id] || ''}
                              onChange={(event) => setSelectedTemplates((current) => ({
                                ...current,
                                [trainer.id]: event.target.value,
                              }))}
                              className="h-9 min-w-0 flex-1 rounded-lg border-0 bg-white px-2 text-xs font-medium text-slate-700 ring-1 ring-slate-300 focus:ring-2 focus:ring-indigo-600"
                              aria-label={`Select WhatsApp template for ${trainer.name}`}
                            >
                              <option value="">Select template</option>
                              {(templates || []).map((template) => (
                                <option key={template.id} value={template.id}>{template.name}</option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => sendTemplate(trainer)}
                              disabled={!whatsappUrl(trainer.phone) || !selectedTemplates[trainer.id]}
                              className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-600 text-white shadow-sm transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                              aria-label={`Send WhatsApp template to ${trainer.name}`}
                              title="Send"
                            >
                              <Send className="size-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expanded === trainer.id && (
                        <tr>
                          <td colSpan={10} className="whitespace-normal bg-slate-50/70 px-5 py-4">
                            {paymentLoading[trainer.id] && <Loader />}
                            {paymentError[trainer.id] && <Alert>{paymentError[trainer.id]}</Alert>}
                            {!paymentLoading[trainer.id] && !paymentError[trainer.id] && (
                              paymentHistory[trainer.id]?.length > 0 ? (
                                <div className="max-w-full overflow-x-auto">
                                  <table className="data-table min-w-max">
                                    <thead>
                                      <tr>
                                        <th>Payment</th>
                                        <th>Week covered</th>
                                        <th className="text-center">Total approved tasks</th>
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
                                          onClick={() => setViewingPayment({ payment, trainer })}
                                        >
                                          <td>
                                            <Badge tone={payment.number === 1 ? 'violet' : 'indigo'}>
                                              {ordinal(payment.number)} payment
                                            </Badge>
                                          </td>
                                          <td className="text-slate-600">
                                            <p>
                                              {payment.weekStartDate && payment.weekEndDate
                                                ? `${formatDate(payment.weekStartDate)} - ${formatDate(payment.weekEndDate)}`
                                                : 'Not specified'}
                                            </p>
                                            <p className="mt-1">
                                              <Badge tone={getWorkStatusTone(payment.workStatus)}>
                                                {getWorkStatusLabel(payment.workStatus)}
                                              </Badge>
                                            </p>
                                          </td>
                                          <td className="text-center font-semibold">
                                            {payment.approvedTasks === null ? '—' : formatNumber(payment.approvedTasks)}
                                          </td>
                                          <td className="num">
                                            <p className="font-semibold text-emerald-700">{formatMoney(payment.receivedAmount)}</p>
                                            {payment.receivedDate && (
                                              <p className="text-xs text-slate-500">{formatDate(payment.receivedDate)}</p>
                                            )}
                                          </td>
                                          <td>
                                            {payment.receivedAmount !== null && payment.receivedAmount !== undefined ? (
                                              <div>
                                                <Badge tone="emerald">Received in bank</Badge>
                                                <p className="mt-1 text-xs font-semibold text-emerald-700">
                                                  {formatMoney(payment.receivedAmount)}
                                                </p>
                                                {payment.receivedDate && (
                                                  <p className="text-[10px] text-slate-500">{formatDate(payment.receivedDate)}</p>
                                                )}
                                              </div>
                                            ) : (
                                              <Badge tone="amber">Waiting payment</Badge>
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
            payment={viewingPayment.payment}
            trainer={viewingPayment.trainer}
            canEdit={false}
            readOnly
            onClose={() => setViewingPayment(null)}
          />
        </Modal>
      )}

      {checkInModal && (
        <Modal title="Trainer check-in" size="sm" onClose={closeCheckInModal}>
          <form onSubmit={saveCheckIn} className="grid grid-cols-1 gap-5">
            <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
              <p className="font-semibold text-slate-900">{checkInModal.trainer.name}</p>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>ID: {checkInModal.trainer.trainerCode}</span>
                <span>{checkInModal.trainer.phone}</span>
              </div>
              <div className="mt-3">
                <TrainerStatusBadge status={checkInModal.trainer.status} />
              </div>
              {checkInModal.trainer.referralName && (
                <p className="mt-2 text-xs text-slate-500">
                  Referred by <span className="font-semibold text-slate-700">{checkInModal.trainer.referralName}</span>
                </p>
              )}
            </div>

            {checkInError && <Alert>{checkInError}</Alert>}

            <FormField
              label="Check-in number"
              name="checkInNumber"
              as="select"
              value={checkInModal.values.number}
              onChange={(event) => updateCheckInDraft('number', event.target.value)}
              options={[
                { value: '', label: 'Select check-in' },
                ...Array.from({ length: 100 }, (_, index) => ({
                  value: String(index + 1),
                  label: String(index + 1),
                })),
              ]}
            />
            <FormField
              label="Check-in status"
              name="checkInStatus"
              as="select"
              value={checkInModal.values.status}
              onChange={(event) => updateCheckInDraft('status', event.target.value)}
              options={[
                { value: 'done', label: 'Done' },
                { value: 'pending', label: 'Pending' },
              ]}
            />
            <FormField
              label="Check-in date"
              name="checkInDate"
              type="date"
              value={checkInModal.values.date}
              onChange={(event) => updateCheckInDraft('date', event.target.value)}
            />

            <FormActions
              onCancel={closeCheckInModal}
              submitting={checkInSaving}
              submitLabel="Save check-in"
              submittingLabel="Saving…"
            />
          </form>
        </Modal>
      )}
    </div>
  );
}
