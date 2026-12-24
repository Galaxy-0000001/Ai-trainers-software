import { Copy, Mail, Phone } from 'lucide-react';
import { Card, CardHeader } from '../../../components/ui/Card';
import InfoList from '../../../components/ui/InfoList';
import Button from '../../../components/ui/Button';
import LinkedinLink from '../../../components/LinkedinLink';

export default function DetailsInfoTab({ trainer }) {
  async function copyValue(value) {
    if (!value) return;
    await navigator.clipboard?.writeText(value);
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <Card>
        <CardHeader title="Work" />
        <InfoList
          items={[
            { label: 'Project', value: trainer.optional1 || 'Not assigned' },
            { label: 'Referred by', value: trainer.referralName || 'Direct' },
            { label: 'Commission', value: '—' },
            { label: 'Note', value: trainer.description || 'None' },
          ]}
        />
      </Card>

      <Card>
        <CardHeader title="Contact" />
        <div className="divide-y divide-slate-100">
          {[
            { label: 'Phone', value: trainer.phone, icon: Phone, href: trainer.phone ? `tel:${trainer.phone}` : null },
            { label: 'Email', value: trainer.email, icon: Mail, href: trainer.email ? `mailto:${trainer.email}` : null },
            { label: 'LinkedIn', value: trainer.linkedinId, icon: null, href: null },
          ].map(({ label, value, icon: Icon, href }) => (
            <div key={label} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              {Icon && <Icon className="size-4 shrink-0 text-slate-400" aria-hidden="true" />}
              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-500">{label}</p>
                {label === 'LinkedIn' && value
                  ? <LinkedinLink value={value} />
                  : href
                    ? <a href={href} className="block truncate text-sm font-medium text-indigo-600">{value}</a>
                    : <p className="truncate text-sm text-slate-700">{value || '—'}</p>}
              </div>
              {value && (
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Copy}
                  onClick={() => copyValue(value)}
                  aria-label={`Copy ${label.toLowerCase()}`}
                  title={`Copy ${label}`}
                />
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
