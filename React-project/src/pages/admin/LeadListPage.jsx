/** Leads: people who may become trainers. Add, edit, delete, and convert to a trainer. */
import { useState } from 'react';
import { ArrowRightLeft, CalendarDays, Check, KeyRound, Mail, Pencil, Phone, Plus, Trash2, UserPlus } from 'lucide-react';
import LinkedinLink from '../../components/LinkedinLink';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Loader from '../../components/ui/Loader';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';
import SearchInput from '../../components/ui/SearchInput';
import Segmented from '../../components/ui/Segmented';
import { leadsApi } from '../../api/leadsApi';
import LeadForm from '../../features/leads/LeadForm';
import LeadStage from '../../features/leads/LeadStage';
import LeadStatus from '../../features/leads/LeadStatus';
import { useDebounced } from '../../hooks/useDebounced';
import { useFetch } from '../../hooks/useFetch';
import { LEAD_STATUSES } from '../../utils/constants';
import { formatDate } from '../../utils/format';

const STAGE_FILTERS = [{ value: '', label: 'All statuses' }, ...LEAD_STATUSES];

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'converted', label: 'Converted' },
];

function LeadActions({ lead, onEdit, onDelete }) {
  return (
    <div className="flex items-center justify-end gap-1" onClick={(event) => event.stopPropagation()}>
      {!lead.isConverted && (
        <Button size="sm" icon={ArrowRightLeft} to={`/admin/leads/${lead.id}/convert`}>
          Convert
        </Button>
      )}
      <Button variant="ghost" size="sm" icon={Pencil} onClick={() => onEdit(lead)} aria-label={`Edit ${lead.name}`} />
      <Button
        variant="ghost"
        size="sm"
        icon={Trash2}
        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
        onClick={() => onDelete(lead)}
        aria-label={`Delete ${lead.name}`}
      />
    </div>
  );
}

export default function LeadListPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [stage, setStage] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | lead
  const [viewingLead, setViewingLead] = useState(null);
  const query = useDebounced(search.trim());
  const { data: leads, loading, error, reload } = useFetch(
    () => leadsApi.list({ search: query, status, stage }),
    [query, status, stage],
  );

  async function saveLead(values) {
    if (editing === 'new') await leadsApi.create(values);
    else await leadsApi.update(editing.id, values);
    setEditing(null);
    reload();
  }

  async function deleteLead(lead) {
    if (!window.confirm(`Delete lead ${lead.name}?`)) return;
    try {
      await leadsApi.remove(lead.id);
      if (viewingLead?.id === lead.id) setViewingLead(null);
      reload();
    } catch (deleteError) {
      window.alert(deleteError.message);
    }
  }

  const actions = { onEdit: setEditing, onDelete: deleteLead };

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader
        title="Leads"
        description="People who may become AI trainers. Convert a lead when they join."
        actions={
          <Button icon={Plus} onClick={() => setEditing('new')}>
            Add lead
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, email, phone, LinkedIn" />
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={stage}
            onChange={(event) => setStage(event.target.value)}
            aria-label="Filter by status"
            className="rounded-lg border-0 bg-white py-2 pr-8 pl-3 text-sm text-slate-700 shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
          >
            {STAGE_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Segmented options={STATUS_FILTERS} value={status} onChange={setStatus} label="Converted or open" />
        </div>
      </div>

      {error && <Alert>{error.message}</Alert>}
      {loading && !leads && <Loader />}

      {leads && leads.length === 0 && (
        <Card>
          <EmptyState title={query || status || stage ? 'No leads match' : 'No leads yet'} icon={UserPlus}>
            {!query && !status && !stage && 'Click "Add lead" to add the first one.'}
          </EmptyState>
        </Card>
      )}

      {leads && leads.length > 0 && (
        <>
          {/* Phone: cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {leads.map((lead) => (
              <Card
                key={lead.id}
                className="cursor-pointer !p-4 hover:ring-indigo-200"
                onClick={() => setViewingLead(lead)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => event.key === 'Enter' && setViewingLead(lead)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                      {lead.name}
                      {lead.canLogin && (
                        <span title="Can log in">
                          <KeyRound className="size-3.5 text-indigo-500" aria-label="Can log in" />
                        </span>
                      )}
                    </p>
                    <div className="mt-1">
                      <LeadStage status={lead.status} />
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate-500">
                      <Mail className="size-3.5 shrink-0" /> {lead.email}
                    </p>
                    {lead.phone && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Phone className="size-3.5" /> {lead.phone}
                      </p>
                    )}
                    {lead.referralName && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">Referred by {lead.referralName}</p>
                    )}
                  </div>
                  <LeadStatus lead={lead} />
                </div>
                {lead.linkedinId && (
                  <div className="mt-2 truncate text-sm">
                    <LinkedinLink value={lead.linkedinId} />
                  </div>
                )}
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <LeadActions lead={lead} {...actions} />
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop: table */}
          <Card flush className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email ID</th>
                    <th>Phone no.</th>
                    <th>LinkedIn ID</th>
                    <th>Status</th>
                    <th>Lead</th>
                    <th>Added</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr
                      key={lead.id}
                      onClick={() => setViewingLead(lead)}
                      onKeyDown={(event) => event.key === 'Enter' && setViewingLead(lead)}
                      className="cursor-pointer hover:bg-indigo-50/50"
                    >
                      <td className="font-semibold text-slate-900">
                        <span className="flex items-center gap-1.5">
                          {lead.name}
                          {lead.canLogin && (
                            <span title="Can log in">
                              <KeyRound className="size-3.5 text-indigo-500" aria-label="Can log in" />
                            </span>
                          )}
                        </span>
                      </td>
                      <td>{lead.email}</td>
                      <td>{lead.phone || '—'}</td>
                      <td className="max-w-56 truncate">{lead.linkedinId ? <LinkedinLink value={lead.linkedinId} /> : '—'}</td>
                      <td>
                        <LeadStage status={lead.status} />
                      </td>
                      <td>
                        <LeadStatus lead={lead} />
                      </td>
                      <td className="text-slate-500">{formatDate(lead.createdAt)}</td>
                      <td onClick={(event) => event.stopPropagation()}>
                        <LeadActions lead={lead} {...actions} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {editing && (
        <Modal title={editing === 'new' ? 'Add lead' : 'Edit lead'} size="sm" onClose={() => setEditing(null)}>
          <LeadForm lead={editing === 'new' ? null : editing} onSubmit={saveLead} onCancel={() => setEditing(null)} />
        </Modal>
      )}

      {viewingLead && (
        <Modal title="Lead details" size="lg" onClose={() => setViewingLead(null)}>
          <div className="grid grid-cols-1 gap-5">
            <div className="flex flex-col gap-4 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">{viewingLead.name}</h3>
                  {viewingLead.canLogin && (
                    <span title="Can log in" className="grid size-7 place-items-center rounded-full bg-indigo-100 text-indigo-600">
                      <KeyRound className="size-4" aria-label="Can log in" />
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <LeadStatus lead={viewingLead} />
                </div>
              </div>
              <LeadStage status={viewingLead.status} />
            </div>

            <dl className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-slate-500">Email</dt>
                <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Mail className="size-4 shrink-0 text-slate-400" />
                  {viewingLead.email || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Phone</dt>
                <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Phone className="size-4 shrink-0 text-slate-400" />
                  {viewingLead.phone || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Referred by</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-800">
                  {viewingLead.referralName || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">LinkedIn</dt>
                <dd className="mt-1 truncate text-sm">
                  {viewingLead.linkedinId ? <LinkedinLink value={viewingLead.linkedinId} /> : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Added</dt>
                <dd className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <CalendarDays className="size-4 shrink-0 text-slate-400" />
                  {formatDate(viewingLead.createdAt)}
                </dd>
              </div>
            </dl>

            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h4 className="text-sm font-semibold text-slate-900">Onboarding action timeline</h4>
                {!viewingLead.isConverted && (
                  <span className="text-xs font-semibold text-indigo-700">
                    {LEAD_STATUSES.findIndex((step) => step.value === viewingLead.status) + 2 > LEAD_STATUSES.length
                      ? `${LEAD_STATUSES.length} of ${LEAD_STATUSES.length}`
                      : `${Math.max(1, LEAD_STATUSES.findIndex((step) => step.value === viewingLead.status) + 2)} of ${LEAD_STATUSES.length}`}
                  </span>
                )}
              </div>
              <ol className="relative ml-3 border-l-2 border-slate-200">
                {LEAD_STATUSES.map((step, index) => {
                  const currentIndex = LEAD_STATUSES.findIndex((item) => item.value === viewingLead.status);
                  const isDone = currentIndex === -1 ? false : index < currentIndex;
                  const isCurrent = index === currentIndex;
                  return (
                    <li key={step.value} className="relative pb-4 pl-7 last:pb-0">
                      <span
                        className={[
                          'absolute top-0 -left-[17px] grid size-8 place-items-center rounded-full ring-4 ring-white',
                          isDone
                            ? 'bg-emerald-500 text-white'
                            : isCurrent
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-400 ring-slate-100',
                        ].join(' ')}
                      >
                        {isDone ? <Check className="size-4" /> : index + 1}
                      </span>
                      <div
                        className={[
                          'rounded-xl px-3 py-2 ring-1',
                          isCurrent
                            ? 'bg-indigo-50 ring-indigo-200'
                            : isDone
                              ? 'bg-white ring-slate-200'
                              : 'bg-slate-50 ring-slate-100',
                        ].join(' ')}
                      >
                        <p className={`text-sm font-semibold ${isDone || isCurrent ? 'text-slate-900' : 'text-slate-400'}`}>
                          {step.label}
                        </p>
                        {isCurrent && (
                          <p className="mt-0.5 text-xs font-medium text-indigo-700">
                            {viewingLead.isConverted ? 'Completed during conversion' : 'Current action'}
                          </p>
                        )}
                        {isCurrent && step.value === 'profile_details' && (
                          <ul className="mt-2 grid grid-cols-1 gap-1 text-xs text-slate-600">
                            <li>1. Personal Details</li>
                            <li>2. Experience &amp; Skills</li>
                            <li>3. Upload ID &amp; Resume</li>
                          </ul>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>

            <footer
              className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between"
              onClick={(event) => event.stopPropagation()}
            >
              <div>
                {!viewingLead.isConverted && (
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    onClick={() => deleteLead(viewingLead)}
                  >
                    Delete
                  </Button>
                )}
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button
                  variant="secondary"
                  icon={Pencil}
                  onClick={() => {
                    setEditing(viewingLead);
                    setViewingLead(null);
                  }}
                >
                  Edit
                </Button>
                {!viewingLead.isConverted && (
                  <Button
                    icon={ArrowRightLeft}
                    to={`/admin/leads/${viewingLead.id}/convert`}
                    onClick={() => setViewingLead(null)}
                  >
                    Convert to trainer
                  </Button>
                )}
                {viewingLead.convertedTrainerId && (
                  <Button
                    icon={ArrowRightLeft}
                    to={`/admin/trainers/${viewingLead.convertedTrainerId}`}
                    onClick={() => setViewingLead(null)}
                  >
                    View trainer
                  </Button>
                )}
              </div>
            </footer>
          </div>
        </Modal>
      )}

    </div>
  );
}
