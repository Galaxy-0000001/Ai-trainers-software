/** Share of trainers by type: tasker, reviewer, both. */
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Users } from 'lucide-react';
import EmptyState from '../../components/ui/EmptyState';
import { labelOf, TRAINER_TYPES } from '../../utils/constants';
import { formatPercent } from '../../utils/format';
import ChartCard from './ChartCard';
import { SERIES, SURFACE, tooltipProps } from './chartTheme';

export default function TypeChart({ data, className }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const rows = data.map((item) => ({
    ...item,
    label: labelOf(TRAINER_TYPES, item.key),
    share: total ? item.count / total : 0,
  }));

  return (
    <ChartCard
      className={className}
      title="Trainers by type"
      description="Taskers, reviewers and both"
      table={{
        columns: [
          { key: 'label', label: 'Type' },
          { key: 'count', label: 'Trainers', align: 'right' },
          { key: 'share', label: 'Share', align: 'right', format: formatPercent },
        ],
        rows,
      }}
    >
      {total === 0 ? (
        <EmptyState title="No trainers yet" icon={Users} />
      ) : (
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={rows} dataKey="count" nameKey="label" innerRadius="62%" outerRadius="92%" stroke={SURFACE} strokeWidth={2}>
                  {rows.map((row, index) => (
                    <Cell key={row.key} fill={SERIES[index]} />
                  ))}
                </Pie>
                <Tooltip {...tooltipProps} formatter={(value) => [value, 'Trainers']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="text-3xl font-bold text-slate-900 tabular-nums">{total}</p>
                <p className="text-xs font-medium text-slate-500">trainers</p>
              </div>
            </div>
          </div>

          {/* Legend with values: identity never relies on colour alone */}
          <ul className="w-full space-y-2">
            {rows.map((row, index) => (
              <li key={row.key} className="flex items-center gap-2.5 text-sm">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: SERIES[index] }} />
                <span className="flex-1 text-slate-700">{row.label}</span>
                <span className="font-semibold text-slate-900 tabular-nums">{row.count}</span>
                <span className="w-10 text-right text-slate-500 tabular-nums">{formatPercent(row.share)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ChartCard>
  );
}
