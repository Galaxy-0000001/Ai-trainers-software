/**
 * A card holding one chart, with a Chart / Table switch so every
 * number can also be read as text (accessibility + exact values).
 *   table: { columns: [{ key, label, format?, align? }], rows: [...] }
 */
import { useState } from 'react';
import { Card, CardHeader } from '../../components/ui/Card';
import Segmented from '../../components/ui/Segmented';
import { cn } from '../../utils/cn';

const VIEWS = [
  { value: 'chart', label: 'Chart' },
  { value: 'table', label: 'Table' },
];

export default function ChartCard({ title, description, table, className, children }) {
  const [view, setView] = useState('chart');

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader
        title={title}
        description={description}
        action={table && <Segmented options={VIEWS} value={view} onChange={setView} label={`${title} view`} />}
      />

      {view === 'chart' || !table ? (
        <div className="flex-1">{children}</div>
      ) : (
        <div className="max-h-80 overflow-auto rounded-xl ring-1 ring-slate-100">
          <table className="data-table">
            <thead>
              <tr>
                {table.columns.map((column) => (
                  <th key={column.key} className={column.align === 'right' ? 'num' : undefined}>
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, index) => (
                <tr key={index}>
                  {table.columns.map((column) => (
                    <td key={column.key} className={column.align === 'right' ? 'num' : undefined}>
                      {column.format ? column.format(row[column.key], row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
