/** Leads: people who may become trainers. Add, edit, delete, and convert to a trainer. */
import { useState } from 'react';
import { ArrowRightLeft, KeyRound, Mail, Pencil, Phone, Plus, Trash2, UserPlus } from 'lucide-react';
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
    <div className="flex items-center justify-end gap-1">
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
              <Card key={lead.id} className="!p-4">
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
                    <tr key={lead.id} className="hover:bg-slate-50/60">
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
                      <td>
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

    </div>
  );
}
