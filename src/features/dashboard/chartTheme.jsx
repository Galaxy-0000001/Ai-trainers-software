/**
 * Chart colours and shared settings.
 * SERIES uses a colour-blind-safe palette, always in this fixed order:
 * the first series is blue, the second orange, the third aqua.
 */
export const SERIES = ['#257de0', '#f47230', '#00b894'];

export const AXIS_COLOR = '#64748b'; // slate-500
export const GRID_COLOR = '#e2e8f0'; // slate-200
export const SURFACE = '#ffffff';

export const axisProps = {
  tick: { fill: AXIS_COLOR, fontSize: 12 },
  tickLine: false,
  axisLine: false,
};

export const tooltipProps = {
  cursor: { fill: 'rgba(148, 163, 184, 0.12)', stroke: GRID_COLOR },
  contentStyle: {
    borderRadius: 12,
    border: `1px solid ${GRID_COLOR}`,
    boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
    fontSize: 13,
  },
  labelStyle: { color: '#0f172a', fontWeight: 600, marginBottom: 4 },
  itemStyle: { color: '#334155', padding: 0 },
};

export const legendProps = {
  iconType: 'circle',
  iconSize: 8,
  itemSorter: null, // keep series order (Recharts sorts by name by default)
  wrapperStyle: { fontSize: 13, color: '#334155', paddingBottom: 8 },
  formatter: (value) => <span style={{ color: '#334155' }}>{value}</span>,
};
