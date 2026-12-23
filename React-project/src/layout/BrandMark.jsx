import { cn } from '../utils/cn';

export default function BrandMark({ dark = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-5" />
      <span className={cn('text-base font-bold tracking-tight', dark ? 'text-white' : 'text-slate-900')}>
        AI Trainer Hub
      </span>
    </div>
  );
}
