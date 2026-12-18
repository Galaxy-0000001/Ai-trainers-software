/** The five trainers who withdrew the most from Greenlite. */
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Trophy } from 'lucide-react';
import EmptyState from '../../components/ui/EmptyState';
import { formatMoney, formatMoneyCompact } from '../../utils/format';
import ChartCard from './ChartCard';
import { axisProps, SERIES, tooltipProps } from './chartTheme';

export default function TopEarnersChart({ data, className }) {
  return (
    <ChartCard
      className={className}
      title="Top trainers"
      description="Highest total withdrawals from Greenlite"
      table={{
        columns: [
          { key: 'name', label: 'Trainer' },
          { key: 'withdrawn', label: 'Withdrawn', align: 'right', format: formatMoney },
          { key: 'received', label: 'Received in bank', align: 'right', format: formatMoney },
        ],
        rows: data,
      }}
    >
      {data.length === 0 ? (
        <EmptyState title="No payments yet" icon={Trophy} />
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 64, left: 0, bottom: 0 }}>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={120} {...axisProps} tick={{ ...axisProps.tick, fill: '#334155' }} />
            <Tooltip {...tooltipProps} formatter={(value) => [formatMoney(value), 'Withdrawn']} />
            <Bar dataKey="withdrawn" name="Withdrawn" fill={SERIES[0]} radius={[0, 4, 4, 0]} maxBarSize={18}>
              <LabelList
                dataKey="withdrawn"
                position="right"
                formatter={formatMoneyCompact}
                style={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
