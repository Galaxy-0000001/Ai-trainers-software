/** One project's tab: current totals, status and project details. */
import { CircleCheckBig, CircleDashed, IndianRupee, ListChecks, Pencil, Trash2 } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import StatCard from '../../components/ui/StatCard';
import { labelOf, PLATFORMS, PROJECT_STATUSES } from '../../utils/constants';
import { formatDate, formatMoney, formatNumber } from '../../utils/format';

export const STATUS_TONE = { active: 'indigo', paused: 'amber', completed: 'emerald' };

export default function ProjectDetail({ project, isAdmin, onEdit, onDelete }) {
  const unpaidTasks = Math.max(0, Number(project.tasksCompleted ?? 0) - Number(project.tasksPaid ?? 0));

  return (
    <div className="grid grid-cols-1 gap-4">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900">{project.projectName}</h3>
              <Badge tone={STATUS_TONE[project.status]}>{labelOf(PROJECT_STATUSES, project.status)}</Badge>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {labelOf(PLATFORMS, project.platform)} · Started {formatDate(project.startedOn)}
              {project.notes && ` · ${project.notes}`}
            </p>
          </div>
          <div className="flex gap-1">
            {isAdmin && (
              <>
                <Button variant="ghost" size="sm" icon={Pencil} onClick={onEdit} aria-label="Edit project" />
                <Button variant="ghost" size="sm" icon={Trash2} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={onDelete} aria-label="Delete project" />
              </>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={ListChecks} tone="sky" label="Total completed tasks" value={formatNumber(project.tasksCompleted)} />
        <StatCard icon={CircleCheckBig} tone="violet" label="Total paid tasks" value={formatNumber(project.tasksPaid)} />
        <StatCard
          icon={CircleDashed}
          tone={unpaidTasks > 0 ? 'amber' : 'slate'}
          label="Remaining unpaid tasks"
          value={formatNumber(unpaidTasks)}
        />
        <StatCard icon={IndianRupee} tone="emerald" label="Total paid amount" value={formatMoney(project.amountReceived)} />
      </div>
    </div>
  );
}
