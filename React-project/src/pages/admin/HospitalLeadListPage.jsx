import { useState } from 'react';
import { Building2, Mail, MessageCircle, Pencil, Phone, Plus, Stethoscope, Trash2 } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Loader from '../../components/ui/Loader';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/ui/PageHeader';
import SearchInput from '../../components/ui/SearchInput';
import HospitalLeadForm from '../../features/hospitalLeads/HospitalLeadForm';
import { useDebounced } from '../../hooks/useDebounced';
import { useFetch } from '../../hooks/useFetch';
import { hospitalLeadsApi } from '../../api/hospitalLeadsApi';
import { HOSPITAL_LEAD_STATUSES } from '../../utils/constants';

const WHATSAPP_MESSAGE = `🏥 Hello Sir/Madam,

Greetings from Galaxy Script Pvt. Ltd.

My name is Dev, and I am contacting you regarding your hospital's online presence.

Important Notice: We recommend verifying the latest government guidelines applicable
to hospitals regarding website requirements. We do not claim that hospitals without
websites will be seized or penalized.
Our purpose is to help hospitals establish a professional online presence.

We noticed that your hospital may not have an official website. In today's digital world, having a professional website helps hospitals build trust, improve visibility on Google, and makes it easier for patients to find important information.

🌐 We are offering a professional hospital website at just ₹4,999!

✅ Professional and mobile-friendly website
✅ Hospital details, services & facilities
✅ Doctor profiles and contact information
✅ Google-friendly website
✅ Website delivery within 3 days

We would be happy to help your hospital establish a professional online presence.

Interested? Simply reply YES, and our team will contact you with further details.

Regards,
Dev
Galaxy Script Pvt. Ltd.
📞 9131854953`;

const STATUS_STYLES = {
  new: 'bg-blue-50 text-blue-700 ring-blue-200',
  message: 'bg-sky-50 text-sky-700 ring-sky-200',
  meeting: 'bg-violet-50 text-violet-700 ring-violet-200',
  ready_for_project: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  deal_sign: 'bg-amber-50 text-amber-700 ring-amber-200',
  deal_close: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  not_deal: 'bg-rose-50 text-rose-700 ring-rose-200',
  hold: 'bg-slate-100 text-slate-700 ring-slate-200',
};

function HospitalLeadStatus({ status }) {
  const label = HOSPITAL_LEAD_STATUSES.find((option) => option.value === status)?.label ?? status;
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[status] ?? STATUS_STYLES.hold}`}>
      {label}
    </span>
  );
}

function ContactLinks({ phone }) {
  const whatsappNumber = phone.replace(/\D/g, '');
  return (
    <div className="flex items-center gap-1.5">
      <a
        href={`tel:${phone}`}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
        aria-label={`Call ${phone}`}
      >
        <Phone className="size-4" aria-hidden="true" />
        {phone}
      </a>
      {whatsappNumber && (
        <a
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="grid size-8 place-items-center rounded-lg text-emerald-700 hover:bg-emerald-50"
          aria-label={`Open WhatsApp with a prepared hospital website message for ${phone}`}
          title="Open WhatsApp with message"
        >
          <MessageCircle className="size-4" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

function HospitalLeadActions({ hospitalLead, onEdit, onDelete }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="sm"
        icon={Pencil}
        onClick={() => onEdit(hospitalLead)}
        aria-label={`Edit ${hospitalLead.hospitalName}`}
      />
      <Button
        variant="ghost"
        size="sm"
        icon={Trash2}
        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
        onClick={() => onDelete(hospitalLead)}
        aria-label={`Delete ${hospitalLead.hospitalName}`}
      />
    </div>
  );
}

export default function HospitalLeadListPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('new');
  const [editing, setEditing] = useState(null);
  const query = useDebounced(search.trim());
  const { data: hospitalLeads, loading, error, reload } = useFetch(
    () => hospitalLeadsApi.list({ search: query, status }),
    [query, status],
  );

  async function saveHospitalLead(values) {
    if (editing === 'new') await hospitalLeadsApi.create(values);
    else await hospitalLeadsApi.update(editing.id, values);
    setEditing(null);
    reload();
  }

  async function deleteHospitalLead(hospitalLead) {
    if (!window.confirm(`Delete hospital lead ${hospitalLead.hospitalName}?`)) return;
    try {
      await hospitalLeadsApi.remove(hospitalLead.id);
      reload();
    } catch (deleteError) {
      window.alert(deleteError.message);
    }
  }

  const actions = { onEdit: setEditing, onDelete: deleteHospitalLead };

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader
        title="Hospital leads"
        description="Manage hospital contacts and track project discussions."
        actions={
          <Button icon={Plus} onClick={() => setEditing('new')}>
            Add hospital lead
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput value={search} onChange={setSearch} placeholder="Search hospital ID, name, phone, email" />
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter hospital leads by status"
          className="rounded-lg border-0 bg-white py-2 pr-8 pl-3 text-sm text-slate-700 shadow-xs ring-1 ring-slate-300 ring-inset focus:ring-2 focus:ring-indigo-600"
        >
          <option value="new">New</option>
          <option value="">All statuses</option>
          {HOSPITAL_LEAD_STATUSES.filter(({ value }) => value !== 'new').map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      {error && <Alert>{error.message}</Alert>}
      {loading && !hospitalLeads && <Loader />}

      {hospitalLeads && hospitalLeads.length === 0 && (
        <Card>
          <EmptyState
            title={query ? 'No hospital leads match' : status ? `No ${status} hospital leads` : 'No hospital leads yet'}
            icon={Building2}
          >
            {!query && !status && 'Click "Add hospital lead" to add the first one.'}
          </EmptyState>
        </Card>
      )}

      {hospitalLeads && hospitalLeads.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {hospitalLeads.map((hospitalLead, index) => (
              <Card key={hospitalLead.id} className="!p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">S.No. {index + 1}</p>
                    <p className="mt-1 font-semibold text-slate-900">{hospitalLead.hospitalName}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {hospitalLead.hospitalId || 'No hospital ID'} · {hospitalLead.hospitalType || 'Type not specified'}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                      <Stethoscope className="size-4 shrink-0" />
                      {hospitalLead.doctorName || 'Doctor not specified'}
                    </p>
                    {hospitalLead.email && (
                      <a
                        href={`mailto:${hospitalLead.email}`}
                        className="mt-1 flex items-center gap-1.5 text-sm text-indigo-700 hover:underline"
                      >
                        <Mail className="size-4 shrink-0" />
                        {hospitalLead.email}
                      </a>
                    )}
                    {hospitalLead.pincode && <p className="mt-1 text-sm text-slate-600">Pincode: {hospitalLead.pincode}</p>}
                    {hospitalLead.address && <p className="mt-1 text-sm text-slate-600">{hospitalLead.address}</p>}
                    <div className="mt-2">
                      <HospitalLeadStatus status={hospitalLead.status} />
                    </div>
                  </div>
                  <HospitalLeadActions hospitalLead={hospitalLead} {...actions} />
                </div>
                <div className="mt-3 border-t border-slate-100 pt-2">
                  <ContactLinks phone={hospitalLead.phone} />
                </div>
              </Card>
            ))}
          </div>

          <Card flush className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>S.No.</th>
                    <th>Hospital Name</th>
                    <th>Hospital ID</th>
                    <th>Hospital Type</th>
                    <th>Doctor</th>
                    <th>Contact Number</th>
                    <th>Email ID</th>
                    <th>Pincode</th>
                    <th>Address</th>
                    <th>Status</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {hospitalLeads.map((hospitalLead, index) => (
                    <tr key={hospitalLead.id}>
                      <td>{index + 1}</td>
                      <td className="font-semibold text-slate-900">{hospitalLead.hospitalName}</td>
                      <td>{hospitalLead.hospitalId || '—'}</td>
                      <td>{hospitalLead.hospitalType || '—'}</td>
                      <td>{hospitalLead.doctorName || '—'}</td>
                      <td><ContactLinks phone={hospitalLead.phone} /></td>
                      <td>
                        {hospitalLead.email
                          ? <a href={`mailto:${hospitalLead.email}`} className="text-indigo-700 hover:underline">{hospitalLead.email}</a>
                          : '—'}
                      </td>
                      <td>{hospitalLead.pincode || '—'}</td>
                      <td className="max-w-64">{hospitalLead.address || '—'}</td>
                      <td><HospitalLeadStatus status={hospitalLead.status} /></td>
                      <td><HospitalLeadActions hospitalLead={hospitalLead} {...actions} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {editing && (
        <Modal
          title={editing === 'new' ? 'Add hospital lead' : 'Edit hospital lead'}
          size="sm"
          onClose={() => setEditing(null)}
        >
          <HospitalLeadForm
            hospitalLead={editing === 'new' ? null : editing}
            onSubmit={saveHospitalLead}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  );
}
