/** How many trainers are at each status, in journey order. */
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { labelOf, TRAINER_STATUSES } from '../../utils/constants';
import ChartCard from './ChartCard';
import { axisProps, SERIES, tooltipProps } from './chartTheme';

export default function StatusChart({ data, className }) {
  const rows = data.map((item) => ({ ...item, label: labelOf(TRAINER_STATUSES, item.key) }));

  return (
    <ChartCard
      className={className}
      title="Trainers by status"
      description="Where every trainer is in their journey"
      table={{
        columns: [
          { key: 'label', label: 'Status' },
          { key: 'count', label: 'Trainers', align: 'right' },
        ],
        rows,
      }}
    >
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 32, left: 0, bottom: 0 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey="label" width={190} {...axisProps} tick={{ ...axisProps.tick, fill: '#334155' }} />
          <Tooltip {...tooltipProps} formatter={(value) => [value, 'Trainers']} />
          <Bar dataKey="count" name="Trainers" fill={SERIES[0]} radius={[0, 4, 4, 0]} maxBarSize={18}>
            <LabelList dataKey="count" position="right" style={{ fill: '#334155', fontSize: 12, fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
