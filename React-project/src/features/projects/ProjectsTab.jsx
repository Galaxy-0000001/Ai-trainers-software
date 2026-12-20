/**
 * Projects: an "All projects" overview plus one tab per assigned project.
 * Admins can add, edit and delete projects; trainers can add projects.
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
import { formatMoney, formatNumber } from '../../utils/format';
import ProjectDetail, { STATUS_TONE } from './ProjectDetail';
import ProjectForm from './ProjectForm';

const ALL = 'all';

/** Sum a project total, calculating unpaid tasks from completed and paid totals. */
function sum(projects, key) {
  return projects.reduce((total, project) => {
    const value = key === 'unpaidTasks'
      ? Math.max(0, Number(project.tasksCompleted ?? 0) - Number(project.tasksPaid ?? 0))
      : Number(project[key] ?? 0);
    return total + value;
  }, 0);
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
  const { data: fetchedProjects, loading, error, reload } = useFetch(() => projectsApi.list(trainerId), [trainerId]);
  const projects = Array.isArray(fetchedProjects) ? fetchedProjects : [];
  const [activeId, setActiveId] = useState(ALL);
  const [modal, setModal] = useState(null); // { type: 'new' | 'edit', project }

  if (loading && !fetchedProjects) return <Loader />;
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

  async function deleteProject(project) {
    if (!window.confirm(`Delete project "${project.projectName}"?`)) return;
    try {
      await projectsApi.remove(trainerId, project.id);
      setActiveId(ALL);
      reload();
    } catch (deleteError) {
      window.alert(deleteError.message);
    }
  }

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
          onEdit={() => setModal({ type: 'edit', project: active })}
          onDelete={() => deleteProject(active)}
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
            />
          </div>

          <Card flush>
            <div className="px-5 py-4">
              <h3 className="text-sm font-semibold text-slate-900">All projects</h3>
              <p className="text-xs text-slate-500">Project status and current totals</p>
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
                        <td className="num">{formatNumber(Math.max(0, Number(project.tasksCompleted) - Number(project.tasksPaid)))}</td>
                        <td className="num">
                          <p className="font-semibold text-emerald-700">{formatMoney(project.amountReceived)}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {(modal?.type === 'new' || modal?.type === 'edit') && (
        <Modal title={modal.type === 'new' ? 'Add project' : 'Edit project'} onClose={close}>
          <ProjectForm project={modal.project} onSubmit={saveProject} onCancel={close} />
        </Modal>
      )}
    </div>
  );
}
