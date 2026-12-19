/**
 * One project's tab: its totals (completed, paid, unpaid, amount in ₹ and $)
 * and its weeks (1st week, 2nd week...), each with that week's own numbers.
 */
import { CalendarPlus, CalendarRange, CircleCheckBig, CircleDashed, IndianRupee, ListChecks, Pencil, Trash2 } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import StatCard from '../../components/ui/StatCard';
import { weekTotals } from './weekTotals';
import { labelOf, PLATFORMS, PROJECT_STATUSES } from '../../utils/constants';
import { formatCurrency, formatDate, formatDateTime, formatMoney, formatNumber, ordinal } from '../../utils/format';

export const STATUS_TONE = { active: 'indigo', paused: 'amber', completed: 'emerald' };

const usd = (value) => formatCurrency(value, 'USD');

/** That week's own number. */
function WeekValue({ value, format = formatNumber }) {
  return <span className="font-semibold text-slate-900 tabular-nums">{value === null ? '—' : format(value)}</span>;
}

export default function ProjectDetail({ project, isAdmin, onProgress, onEdit, onDelete, onEditEntry, onDeleteEntry }) {
  const totals = weekTotals(project); // sum of all weeks entered
  const amountHint = `≈ ${usd(totals.amountReceivedUsd)}`;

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
            <Button size="sm" icon={CalendarPlus} onClick={onProgress}>
              Add {ordinal(project.history.length + 1)} week
            </Button>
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
        <StatCard icon={ListChecks} tone="sky" label="Total completed tasks" value={formatNumber(totals.tasksCompleted)} hint={`${project.history.length} weeks`} />
        <StatCard icon={CircleCheckBig} tone="violet" label="Total paid tasks" value={formatNumber(totals.tasksPaid)} />
        <StatCard
          icon={CircleDashed}
          tone={totals.unpaidTasks > 0 ? 'amber' : 'slate'}
          label="Remaining unpaid tasks"
          value={formatNumber(totals.unpaidTasks)}
        />
        <StatCard icon={IndianRupee} tone="emerald" label="Total paid amount" value={formatMoney(totals.amountReceived)} hint={amountHint} />
      </div>

      <Card flush className="min-w-0">
        <div className="px-5 py-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CalendarRange className="size-4 text-indigo-600" /> Weeks
          </h3>
          <p className="text-xs text-slate-500">Each week's own numbers, newest first</p>
        </div>

        {project.history.some((week) => !week.totals) && (
          <div className="px-5 pb-3">
            <Alert>The server is running an older version. Restart the backend (and run npm run db:migrate) to see weeks.</Alert>
          </div>
        )}

        {project.history.length === 0 ? (
          <EmptyState title="No weeks yet" icon={CalendarRange}>
            Click "Add 1st week" to record the first week.
          </EmptyState>
        ) : (
          <div className="max-w-full overflow-x-auto overscroll-x-contain">
            <table className="data-table min-w-max">
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Entered on</th>
                  <th className="num">Tasks completed</th>
                  <th className="num">Tasks paid</th>
                  <th className="num">Unpaid (total)</th>
                  <th className="num">Amount paid (₹)</th>
                  <th className="num">Amount paid ($)</th>
                  <th>By</th>
                  {isAdmin && <th aria-label="Actions" />}
                </tr>
              </thead>
              <tbody>
                {project.history.filter((week) => week.totals).map((week) => (
                  <tr key={week.id} className="hover:bg-slate-50/60">
                    <td>
                      <Badge tone={week.number === 1 ? 'violet' : 'indigo'}>{ordinal(week.number)} week</Badge>
                    </td>
                    <td className="text-slate-600">{formatDateTime(week.createdAt)}</td>
                    <td className="num">
                      <WeekValue value={week.tasksCompleted} />
                    </td>
                    <td className="num">
                      <WeekValue value={week.tasksPaid} />
                    </td>
                    <td className="num">
                      <span className={week.totals.unpaidTasks > 0 ? 'font-semibold text-amber-700' : 'text-slate-500'}>
                        {formatNumber(week.totals.unpaidTasks)}
                      </span>
                    </td>
                    <td className="num">
                      <WeekValue value={week.amountInr} format={formatMoney} />
                    </td>
                    <td className="num">
                      <WeekValue value={week.amountUsd} format={usd} />
                    </td>
                    <td className="capitalize text-slate-500">{week.updatedBy}</td>
                    {isAdmin && (
                      <td>
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" icon={Pencil} onClick={() => onEditEntry(week)} aria-label={`Edit ${ordinal(week.number)} week`} />
                          <Button variant="ghost" size="sm" icon={Trash2} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => onDeleteEntry(week)} aria-label={`Delete ${ordinal(week.number)} week`} />
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
