/**
 * Project history.
 *  Admin:   add / edit / delete projects.
 *  Trainer: view, and raise tasks + amount with "Update progress".
 */
import { useState } from 'react';
import { CircleCheckBig, FolderKanban, IndianRupee, ListChecks, Pencil, Plus, Trash2, TrendingUp } from 'lucide-react';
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
import { formatDate, formatMoney, formatNumber } from '../../utils/format';
import ProgressForm from './ProgressForm';
import ProjectForm from './ProjectForm';

const STATUS_TONE = { active: 'indigo', paused: 'amber', completed: 'emerald' };

function sum(projects, key) {
  return projects.reduce((total, project) => total + Number(project[key]), 0);
}

export default function ProjectsTab({ trainerId, isAdmin }) {
  const { data: projects, loading, error, reload } = useFetch(() => projectsApi.list(trainerId), [trainerId]);
  const [modal, setModal] = useState(null); // { type: 'new' | 'edit' | 'progress', project }

  if (loading && !projects) return <Loader />;
  if (error) return <Alert>{error.message}</Alert>;

  const close = () => setModal(null);

  async function saveProject(values) {
    if (modal.type === 'new') await projectsApi.create(trainerId, values);
    else await projectsApi.update(trainerId, modal.project.id, values);
    close();
    reload();
  }

  async function saveProgress(values) {
    await projectsApi.updateProgress(trainerId, modal.project.id, values);
    close();
    reload();
  }

  async function deleteProject(project) {
    if (!window.confirm(`Delete project "${project.projectName}"?`)) return;
    try {
      await projectsApi.remove(trainerId, project.id);
      reload();
    } catch (deleteError) {
      window.alert(deleteError.message);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={FolderKanban} tone="indigo" label="Projects" value={projects.length} />
        <StatCard icon={ListChecks} tone="sky" label="Tasks completed" value={formatNumber(sum(projects, 'tasksCompleted'))} />
        <StatCard icon={CircleCheckBig} tone="violet" label="Paid tasks" value={formatNumber(sum(projects, 'tasksPaid'))} />
        <StatCard icon={IndianRupee} tone="emerald" label="Amount received" value={formatMoney(sum(projects, 'amountReceived'))} />
      </div>

      <Card flush>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <h3 className="font-semibold text-slate-900">Project history</h3>
            <p className="text-sm text-slate-500">
              {isAdmin ? 'Projects, tasks done and payments received' : 'Use "Update progress" to add tasks you have done'}
            </p>
          </div>
          {isAdmin && (
            <Button icon={Plus} onClick={() => setModal({ type: 'new' })}>
              Add project
            </Button>
          )}
        </div>

        {projects.length === 0 ? (
          <EmptyState title="No projects yet" icon={FolderKanban} />
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Platform</th>
                  <th>Status</th>
                  <th>Started</th>
                  <th className="num">Tasks done</th>
                  <th className="num">Paid tasks</th>
                  <th className="num">Amount received</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-slate-50/60">
                    <td>
                      <p className="font-semibold text-slate-900">{project.projectName}</p>
                      {project.notes && <p className="max-w-56 truncate text-xs text-slate-500">{project.notes}</p>}
                    </td>
                    <td>{labelOf(PLATFORMS, project.platform)}</td>
                    <td>
                      <Badge tone={STATUS_TONE[project.status]}>{labelOf(PROJECT_STATUSES, project.status)}</Badge>
                    </td>
                    <td>{formatDate(project.startedOn)}</td>
                    <td className="num">{formatNumber(project.tasksCompleted)}</td>
                    <td className="num">{formatNumber(project.tasksPaid)}</td>
                    <td className="num font-semibold text-emerald-700">{formatMoney(project.amountReceived)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <Button variant="secondary" size="sm" icon={TrendingUp} onClick={() => setModal({ type: 'progress', project })}>
                          Update progress
                        </Button>
                        {isAdmin && (
                          <>
                            <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setModal({ type: 'edit', project })} aria-label="Edit project" />
                            <Button variant="ghost" size="sm" icon={Trash2} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => deleteProject(project)} aria-label="Delete project" />
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {modal?.type === 'progress' && (
        <Modal title={`Update progress · ${modal.project.projectName}`} size="sm" onClose={close}>
          <ProgressForm project={modal.project} increaseOnly={!isAdmin} onSubmit={saveProgress} onCancel={close} />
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
