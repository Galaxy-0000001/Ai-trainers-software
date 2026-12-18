import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/** Shows a password as dots, with a Show / Hide toggle. */
export default function SecretText({ value }) {
  const [visible, setVisible] = useState(false);
  if (!value) return null;

  return (
    <span className="inline-flex items-center gap-2">
      <code className="rounded bg-slate-100 px-2 py-0.5 font-mono text-sm">{visible ? value : '••••••••'}</code>
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
      >
        {visible ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
        {visible ? 'Hide' : 'Show'}
      </button>
    </span>
  );
}
