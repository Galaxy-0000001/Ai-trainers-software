/** New trainers and new leads added each month. */
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMonth } from '../../utils/format';
import ChartCard from './ChartCard';
import { axisProps, GRID_COLOR, legendProps, SERIES, tooltipProps } from './chartTheme';

const BARS = [
  { key: 'trainers', label: 'New trainers' },
  { key: 'leads', label: 'New leads' },
];

export default function GrowthChart({ data, className }) {
  return (
    <ChartCard
      className={className}
      title="Growth"
      description="Trainers and leads added per month"
      table={{
        columns: [
          { key: 'month', label: 'Month', format: formatMonth },
          ...BARS.map((bar) => ({ key: bar.key, label: bar.label, align: 'right' })),
        ],
        rows: data,
      }}
    >
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} barGap={2} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID_COLOR} />
          <XAxis dataKey="month" tickFormatter={formatMonth} {...axisProps} />
          <YAxis allowDecimals={false} {...axisProps} />
          <Tooltip {...tooltipProps} labelFormatter={formatMonth} />
          <Legend verticalAlign="top" align="right" {...legendProps} />
          {BARS.map((bar, index) => (
            <Bar key={bar.key} dataKey={bar.key} name={bar.label} fill={SERIES[index]} radius={[4, 4, 0, 0]} maxBarSize={16} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
