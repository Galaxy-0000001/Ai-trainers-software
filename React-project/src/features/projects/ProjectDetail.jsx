/**
 * One project's tab: its totals (completed, paid, unpaid, amount in ₹ and $)
 * and every entry made on it, numbered, with what each entry added.
 */
import { CircleCheckBig, CircleDashed, History, IndianRupee, ListChecks, Pencil, Trash2, TrendingUp } from 'lucide-react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import StatCard from '../../components/ui/StatCard';
import { labelOf, PLATFORMS, PROJECT_STATUSES } from '../../utils/constants';
import { formatChange, formatCurrency, formatDate, formatDateTime, formatMoney, formatNumber, ordinal } from '../../utils/format';

export const STATUS_TONE = { active: 'indigo', paused: 'amber', completed: 'emerald' };

const usd = (value) => formatCurrency(value, 'USD');

/** A total with the change from the previous entry underneath. */
function WithChange({ value, change, format = formatNumber, first }) {
  const tone = change > 0 ? 'text-emerald-600' : change < 0 ? 'text-rose-600' : 'text-slate-400';
  return (
    <div className="tabular-nums">
      <p className="font-semibold text-slate-900">{value === null ? '—' : format(value)}</p>
      {!first && change !== null && <p className={`text-xs font-medium ${tone}`}>{formatChange(change, format)}</p>}
    </div>
  );
}

export default function ProjectDetail({ project, isAdmin, onProgress, onEdit, onDelete, onEditEntry, onDeleteEntry }) {
  const amountHint = project.amountReceivedUsd === null ? undefined : `≈ ${usd(project.amountReceivedUsd)}`;

  return (
    <div className="grid grid-cols-1 gap-4">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-semibold text-slate-900">{project.projectName}</h3>
              <Badge tone={STATUS_TONE[project.status]}>{labelOf(PROJECT_STATUSES, project.status)}</Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {labelOf(PLATFORMS, project.platform)} · Started {formatDate(project.startedOn)}
              {project.notes && ` · ${project.notes}`}
            </p>
          </div>
          <div className="flex gap-1">
            <Button size="sm" icon={TrendingUp} onClick={onProgress}>
              Add entry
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
        <StatCard icon={ListChecks} tone="sky" label="Total completed tasks" value={formatNumber(project.tasksCompleted)} />
        <StatCard icon={CircleCheckBig} tone="violet" label="Total paid tasks" value={formatNumber(project.tasksPaid)} />
        <StatCard
          icon={CircleDashed}
          tone={project.unpaidTasks > 0 ? 'amber' : 'slate'}
          label="Remaining unpaid tasks"
          value={formatNumber(project.unpaidTasks)}
          hint="Completed − paid"
        />
        <StatCard icon={IndianRupee} tone="emerald" label="Total paid amount" value={formatMoney(project.amountReceived)} hint={amountHint} />
      </div>

      <Card flush className="min-w-0">
        <div className="px-5 py-4">
          <h3 className="flex items-center gap-2 font-semibold text-slate-900">
            <History className="size-4 text-indigo-600" /> Entries
          </h3>
          <p className="text-sm text-slate-500">Every time the numbers were set, newest first, with what each entry added</p>
        </div>

        {project.history.length === 0 ? (
          <EmptyState title="No entries yet" icon={History} />
        ) : (
          <div className="max-w-full overflow-x-auto overscroll-x-contain">
            <table className="data-table min-w-max">
              <thead>
                <tr>
                  <th>Entry</th>
                  <th>Date &amp; time</th>
                  <th className="num">Completed tasks</th>
                  <th className="num">Paid tasks</th>
                  <th className="num">Unpaid tasks</th>
                  <th className="num">Paid amount (₹)</th>
                  <th className="num">Paid amount ($)</th>
                  <th className="num">Rate</th>
                  <th>By</th>
                  {isAdmin && <th aria-label="Actions" />}
                </tr>
              </thead>
              <tbody>
                {project.history.map((entry) => {
                  const first = entry.number === 1;
                  return (
                    <tr key={entry.id} className="hover:bg-slate-50/60">
                      <td>
                        <Badge tone={first ? 'violet' : 'indigo'}>{ordinal(entry.number)} entry</Badge>
                      </td>
                      <td className="text-slate-600">{formatDateTime(entry.createdAt)}</td>
                      <td className="num">
                        <WithChange value={entry.tasksCompleted} change={entry.change.tasksCompleted} first={first} />
                      </td>
                      <td className="num">
                        <WithChange value={entry.tasksPaid} change={entry.change.tasksPaid} first={first} />
                      </td>
                      <td className="num">{formatNumber(entry.unpaidTasks)}</td>
                      <td className="num">
                        <WithChange value={entry.amountInr} change={entry.change.amountInr} format={formatMoney} first={first} />
                      </td>
                      <td className="num">
                        <WithChange value={entry.amountUsd} change={entry.change.amountUsd} format={usd} first={first} />
                      </td>
                      <td className="num text-xs text-slate-500">{entry.exchangeRate ? `₹${entry.exchangeRate}` : '—'}</td>
                      <td className="capitalize text-slate-500">{entry.updatedBy}</td>
                      {isAdmin && (
                        <td>
                          <div className="flex justify-end gap-1">
                            <Button variant="ghost" size="sm" icon={Pencil} onClick={() => onEditEntry(entry)} aria-label={`Edit ${ordinal(entry.number)} entry`} />
                            <Button variant="ghost" size="sm" icon={Trash2} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => onDeleteEntry(entry)} aria-label={`Delete ${ordinal(entry.number)} entry`} />
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
