import { LoaderCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

export default function Loader({ fullPage = false, text = 'Loading…' }) {
  return (
    <div className={cn('flex items-center justify-center gap-2.5 p-10 text-sm text-slate-500', fullPage && 'min-h-dvh')}>
      <LoaderCircle className="size-5 animate-spin text-indigo-600" aria-hidden="true" />
      {text}
    </div>
  );
}
