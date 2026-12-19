/**
 * Projects: an "All projects" overview plus one tab per assigned project.
 *  Admin:   add / edit / delete projects, add entries.
 *  Trainer: add projects and add entries (numbers can only go up); no edit or delete.
 */
import { useState } from 'react';
import { CircleCheckBig, CircleDashed, FolderKanban, IndianRupee, LayoutGrid, ListChecks, Plus } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import Loader from '../../components/ui/Loader';
import Modal from '../../components/ui/Modal';
import StatCard from '../../components/ui/StatCard';
import { projectsApi } from '../../api/projectsApi';
import { useFetch } from '../../hooks/useFetch';
import { labelOf, PLATFORMS, PROJECT_STATUSES } from '../../utils/constants';
import { cn } from '../../utils/cn';
import { formatCurrency, formatMoney, formatNumber, ordinal } from '../../utils/format';
import EntryForm from './EntryForm';
import ProgressForm from './ProgressForm';
import ProjectDetail, { STATUS_TONE } from './ProjectDetail';
import ProjectForm from './ProjectForm';

const ALL = 'all';

function sum(projects, key) {
  return projects.reduce((total, project) => total + Number(project[key] ?? 0), 0);
}

function ProjectPills({ projects, active, onChange }) {
  const pill = (key, label, extra) => (
    <button
      key={key}
      type="button"
      role="tab"
      aria-selected={active === key}
      onClick={() => onChange(key)}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap transition',
        active === key ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900',
      )}
    >
      {label}
      {extra}
    </button>
  );

  return (
    <nav className="flex gap-1 overflow-x-auto rounded-xl bg-slate-200/60 p-1" role="tablist" aria-label="Projects">
      {pill(ALL, <><LayoutGrid className="size-4" aria-hidden="true" /> All projects</>)}
      {projects.map((project) =>
        pill(
          project.id,
          project.projectName,
          <span className={cn('size-2 rounded-full', { active: 'bg-indigo-500', paused: 'bg-amber-500', completed: 'bg-emerald-500' }[project.status])} />,
        ),
      )}
    </nav>
  );
}

export default function ProjectsTab({ trainerId, isAdmin }) {
  const { data: projects, loading, error, reload } = useFetch(() => projectsApi.list(trainerId), [trainerId]);
  const [activeId, setActiveId] = useState(ALL);
  const [modal, setModal] = useState(null); // { type: 'new' | 'edit' | 'progress' | 'entry', project, entry }

  if (loading && !projects) return <Loader />;
  if (error) return <Alert>{error.message}</Alert>;

  const close = () => setModal(null);
  const active = projects.find((project) => project.id === activeId) ?? null;

  async function saveProject(values) {
    if (modal.type === 'new') {
      const created = await projectsApi.create(trainerId, values);
      setActiveId(created.id);
    } else {
      await projectsApi.update(trainerId, modal.project.id, values);
    }
    close();
    reload();
  }

  async function saveProgress(values) {
    await projectsApi.updateProgress(trainerId, modal.project.id, values);
    close();
    reload();
  }

  async function saveEntry(values) {
    await projectsApi.updateEntry(trainerId, modal.project.id, modal.entry.id, values);
    close();
    reload();
  }

  async function deleteEntry(project, entry) {
    if (!window.confirm(`Delete the ${ordinal(entry.number)} entry of "${project.projectName}"?`)) return;
    try {
      await projectsApi.removeEntry(trainerId, project.id, entry.id);
      reload();
    } catch (deleteError) {
      window.alert(deleteError.message);
    }
  }

  async function deleteProject(project) {
    if (!window.confirm(`Delete project "${project.projectName}" and all its entries?`)) return;
    try {
      await projectsApi.remove(trainerId, project.id);
      setActiveId(ALL);
      reload();
    } catch (deleteError) {
      window.alert(deleteError.message);
    }
  }

  const totalUsd = sum(projects, 'amountReceivedUsd');

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <ProjectPills projects={projects} active={active ? active.id : ALL} onChange={setActiveId} />
        </div>
        <Button icon={Plus} onClick={() => setModal({ type: 'new' })}>
          Add project
        </Button>
      </div>

      {active ? (
        <ProjectDetail
          project={active}
          isAdmin={isAdmin}
          onProgress={() => setModal({ type: 'progress', project: active })}
          onEdit={() => setModal({ type: 'edit', project: active })}
          onDelete={() => deleteProject(active)}
          onEditEntry={(entry) => setModal({ type: 'entry', project: active, entry })}
          onDeleteEntry={(entry) => deleteEntry(active, entry)}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard icon={FolderKanban} tone="indigo" label="Projects" value={projects.length} />
            <StatCard icon={ListChecks} tone="sky" label="Total completed tasks" value={formatNumber(sum(projects, 'tasksCompleted'))} />
            <StatCard icon={CircleCheckBig} tone="violet" label="Total paid tasks" value={formatNumber(sum(projects, 'tasksPaid'))} />
            <StatCard icon={CircleDashed} tone="amber" label="Remaining unpaid tasks" value={formatNumber(sum(projects, 'unpaidTasks'))} />
            <StatCard
              icon={IndianRupee}
              tone="emerald"
              label="Total paid amount"
              value={formatMoney(sum(projects, 'amountReceived'))}
              hint={totalUsd > 0 ? `≈ ${formatCurrency(totalUsd, 'USD')}` : undefined}
            />
          </div>

          <Card flush>
            <div className="px-5 py-4">
              <h3 className="font-semibold text-slate-900">All projects</h3>
              <p className="text-sm text-slate-500">Open a project's tab to see its entries and add new ones</p>
            </div>

            {projects.length === 0 ? (
              <EmptyState title="No projects yet" icon={FolderKanban}>
                Click "Add project" to add the first project.
              </EmptyState>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Platform</th>
                      <th>Status</th>
                      <th className="num">Completed</th>
                      <th className="num">Paid</th>
                      <th className="num">Unpaid</th>
                      <th className="num">Paid amount</th>
                      <th className="num">Entries</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => (
                      <tr key={project.id} className="cursor-pointer hover:bg-slate-50/60" onClick={() => setActiveId(project.id)}>
                        <td className="font-semibold text-indigo-700">{project.projectName}</td>
                        <td>{labelOf(PLATFORMS, project.platform)}</td>
                        <td>
                          <Badge tone={STATUS_TONE[project.status]}>{labelOf(PROJECT_STATUSES, project.status)}</Badge>
                        </td>
                        <td className="num">{formatNumber(project.tasksCompleted)}</td>
                        <td className="num">{formatNumber(project.tasksPaid)}</td>
                        <td className="num">{formatNumber(project.unpaidTasks)}</td>
                        <td className="num">
                          <p className="font-semibold text-emerald-700">{formatMoney(project.amountReceived)}</p>
                          {project.amountReceivedUsd !== null && (
                            <p className="text-xs text-slate-400">≈ {formatCurrency(project.amountReceivedUsd, 'USD')}</p>
                          )}
                        </td>
                        <td className="num">{project.history.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {modal?.type === 'progress' && (
        <Modal title={`Add entry · ${modal.project.projectName}`} onClose={close}>
          <ProgressForm project={modal.project} increaseOnly={!isAdmin} onSubmit={saveProgress} onCancel={close} />
        </Modal>
      )}

      {modal?.type === 'entry' && (
        <Modal title={`Edit entry · ${modal.project.projectName}`} onClose={close}>
          <EntryForm entry={modal.entry} isLatest={modal.entry.id === modal.project.history[0]?.id} onSubmit={saveEntry} onCancel={close} />
        </Modal>
      )}

      {(modal?.type === 'new' || modal?.type === 'edit') && (
        <Modal title={modal.type === 'new' ? 'Add project' : 'Edit project'} onClose={close}>
          <ProjectForm project={modal.project} onSubmit={saveProject} onCancel={close} />
        </Modal>
      )}
    </div>
  );
}
