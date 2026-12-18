/** Money per month: withdrawn from Greenlite, received in bank, commission paid. */
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMoney, formatMoneyCompact, formatMonth } from '../../utils/format';
import ChartCard from './ChartCard';
import { axisProps, GRID_COLOR, legendProps, SERIES, SURFACE, tooltipProps } from './chartTheme';

const LINES = [
  { key: 'withdrawn', label: 'Withdrawn' },
  { key: 'received', label: 'Received in bank' },
  { key: 'commission', label: 'Commission paid' },
];

export default function MoneyFlowChart({ data, className }) {
  return (
    <ChartCard
      className={className}
      title="Money flow"
      description="Last 12 months, by withdrawal date"
      table={{
        columns: [
          { key: 'month', label: 'Month', format: formatMonth },
          ...LINES.map((line) => ({ key: line.key, label: line.label, format: formatMoney, align: 'right' })),
        ],
        rows: data,
      }}
    >
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID_COLOR} />
          <XAxis dataKey="month" tickFormatter={formatMonth} {...axisProps} />
          <YAxis tickFormatter={formatMoneyCompact} width={64} {...axisProps} />
          <Tooltip {...tooltipProps} cursor={{ stroke: GRID_COLOR }} labelFormatter={formatMonth} formatter={(value) => formatMoney(value)} />
          <Legend verticalAlign="top" align="right" {...legendProps} />
          {LINES.map((line, index) => (
            <Line
              key={line.key}
              type="monotone"
              dataKey={line.key}
              name={line.label}
              stroke={SERIES[index]}
              strokeWidth={2}
              dot={{ r: 4, fill: SERIES[index], stroke: SURFACE, strokeWidth: 2 }}
              activeDot={{ r: 6, stroke: SURFACE, strokeWidth: 2 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
