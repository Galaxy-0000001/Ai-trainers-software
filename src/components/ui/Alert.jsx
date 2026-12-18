import { CircleAlert, Info } from 'lucide-react';
import { cn } from '../../utils/cn';

const STYLES = {
  error: { classes: 'bg-rose-50 text-rose-700 ring-rose-200', icon: CircleAlert },
  info: { classes: 'bg-indigo-50 text-indigo-800 ring-indigo-200', icon: Info },
};

/** A coloured message box. type: 'error' | 'info' */
export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  const { classes, icon: Icon } = STYLES[type];

  return (
    <div
      className={cn('flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium ring-1 ring-inset', classes)}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
