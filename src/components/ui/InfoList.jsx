/** Read-only label/value rows. items: [{ label, value }] */
export default function InfoList({ items }) {
  return (
    <dl className="divide-y divide-slate-100">
      {items.map((item) => (
        <div key={item.label} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
          <dt className="text-sm font-medium text-slate-500">{item.label}</dt>
          <dd className="text-sm whitespace-pre-wrap text-slate-900 sm:col-span-2">
            {item.value || item.value === 0 ? item.value : <span className="text-slate-400">—</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
