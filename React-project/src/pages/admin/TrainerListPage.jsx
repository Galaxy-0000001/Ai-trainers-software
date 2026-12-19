/** All AI trainers. Filter by status, search, and click a trainer to open their details. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Phone, Plus, Users } from 'lucide-react';
import RoleBadge from '../../components/RoleBadge';
import TrainerStatusBadge from '../../components/TrainerStatusBadge';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Loader from '../../components/ui/Loader';
import PageHeader from '../../components/ui/PageHeader';
import SearchInput from '../../components/ui/SearchInput';
import { trainersApi } from '../../api/trainersApi';
import { useDebounced } from '../../hooks/useDebounced';
import { useFetch } from '../../hooks/useFetch';
import { TRAINER_STATUSES } from '../../utils/constants';

const STATUS_FILTERS = [{ value: '', label: 'All statuses' }, ...TRAINER_STATUSES];

export default function TrainerListPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const query = useDebounced(search.trim());
  const { data: trainers, loading, error } = useFetch(() => trainersApi.list({ search: query, status }), [query, status]);

  const openTrainer = (trainer) => navigate(`/admin/trainers/${trainer.id}`);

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
      </div>

      {error && <Alert>{error.message}</Alert>}
      {loading && !trainers && <Loader />}

      {trainers && trainers.length === 0 && (
        <Card>
          <EmptyState title={query || status ? 'No trainers match' : 'No AI trainers yet'} icon={Users}>
            {!query && !status && 'Click "Add AI trainer" to add the first one.'}
          </EmptyState>
        </Card>
      )}

      {trainers && trainers.length > 0 && (
        <>
          {/* Phone: tappable cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {trainers.map((trainer) => (
              <button
                key={trainer.id}
                type="button"
                onClick={() => openTrainer(trainer)}
                className="flex w-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-sm active:bg-slate-50"
              >
                <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 font-bold text-white">
                  {trainer.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-semibold text-slate-900">{trainer.name}</p>
                    <span className="font-mono text-xs text-slate-500">{trainer.trainerCode}</span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <Phone className="size-3.5" /> {trainer.phone}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <TrainerStatusBadge status={trainer.status} />
                  </div>
                </div>
                <ChevronRight className="size-5 shrink-0 text-slate-400" />
              </button>
            ))}
          </div>

          {/* Desktop: table, click a row to open */}
          <Card flush className="hidden md:block">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Mobile no.</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th aria-label="Open" />
                  </tr>
                </thead>
                <tbody>
                  {trainers.map((trainer) => (
                    <tr
                      key={trainer.id}
                      tabIndex={0}
                      onClick={() => openTrainer(trainer)}
                      onKeyDown={(event) => event.key === 'Enter' && openTrainer(trainer)}
                      className="cursor-pointer transition hover:bg-indigo-50/50 focus:bg-indigo-50/50 focus:outline-none"
                    >
                      <td className="font-mono text-xs font-semibold text-slate-600">{trainer.trainerCode}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="grid size-8 place-items-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-700">
                            {trainer.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-900">{trainer.name}</span>
                        </div>
                      </td>
                      <td>{trainer.phone}</td>
                      <td>
                        <RoleBadge role={trainer.role} />
                      </td>
                      <td>
                        <TrainerStatusBadge status={trainer.status} />
                      </td>
                      <td className="text-right">
                        <ChevronRight className="inline size-4 text-slate-400" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
