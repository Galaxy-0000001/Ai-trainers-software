/** What a logged-in lead sees: their onboarding steps and where they are now. */
import { Check, ExternalLink, Mail, Phone } from 'lucide-react';
import Alert from '../../components/ui/Alert';
import { Card } from '../../components/ui/Card';
import Loader from '../../components/ui/Loader';
import PageHeader from '../../components/ui/PageHeader';
import { leadsApi } from '../../api/leadsApi';
import { useFetch } from '../../hooks/useFetch';
import { LEAD_STATUSES } from '../../utils/constants';
import { cn } from '../../utils/cn';

export default function LeadHomePage() {
  const { data: lead, loading, error } = useFetch(() => leadsApi.me(), []);

  if (loading && !lead) return <Loader />;
  if (error) return <Alert>{error.message}</Alert>;

  const current = LEAD_STATUSES.findIndex((step) => step.value === lead.status);
  const done = current + 1;

  return (
    <div className="grid grid-cols-1 gap-5">
      <PageHeader title={`Hi ${lead.name.split(' ')[0]}`} description="Your onboarding progress as an AI trainer." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900">Onboarding steps</h2>
            <span className="text-xs font-semibold text-indigo-700">
              {done} of {LEAD_STATUSES.length} done
            </span>
          </div>
          <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${(done / LEAD_STATUSES.length) * 100}%` }} />
          </div>

          <ol className="grid grid-cols-1 gap-3">
            {LEAD_STATUSES.map((step, index) => {
              const state = index < current ? 'done' : index === current ? 'current' : 'next';
              return (
                <li
                  key={step.value}
                  className={cn(
                    'grid grid-cols-[auto_1fr_auto] items-start gap-3 rounded-xl px-4 py-3 ring-1',
                    state === 'current' && 'bg-indigo-50 ring-indigo-200',
                    state === 'done' && 'bg-white ring-slate-200',
                    state === 'next' && 'bg-slate-50 ring-slate-100',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold',
                      state === 'done' && 'bg-emerald-500 text-white',
                      state === 'current' && 'bg-indigo-600 text-white',
                      state === 'next' && 'bg-slate-200 text-slate-500',
                    )}
                  >
                    {state === 'done' ? <Check className="size-4" aria-hidden="true" /> : index + 1}
                  </span>
                  <div className="min-w-0">
                    <span className={cn('text-sm font-medium', state === 'next' ? 'text-slate-400' : 'text-slate-900')}>
                      {step.label}
                    </span>
                    {step.value === 'profile_details' && state === 'current' && (
                      <div className="mt-3 grid grid-cols-1 gap-2 text-xs">
                        {['Personal Details', 'Experience & Skills', 'Upload ID & Resume'].map((profileStep) => (
                          <div key={profileStep} className="flex items-center gap-2 text-slate-600">
                            <span className="size-1.5 rounded-full bg-indigo-400" />
                            {profileStep}
                          </div>
                        ))}
                        <a
                          href="https://platform.hirepowerai.tech/profile/edit"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1.5 font-semibold text-indigo-700 hover:text-indigo-600"
                        >
                          Start your profile
                          <ExternalLink className="size-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                  {state === 'current' && <span className="text-xs font-semibold text-indigo-700">Current</span>}
                </li>
              );
            })}
          </ol>
        </Card>

        <Card>
          <h2 className="mb-4 text-sm font-semibold text-slate-900">Your details</h2>
          <dl className="grid grid-cols-1 gap-3 text-sm">
            <div className="flex items-center gap-2 text-slate-700">
              <Mail className="size-4 text-slate-400" aria-hidden="true" /> {lead.email}
            </div>
            {lead.phone && (
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="size-4 text-slate-400" aria-hidden="true" /> {lead.phone}
              </div>
            )}
          </dl>
          <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
            Your status is updated by the admin as each step is done.
          </p>
        </Card>
      </div>
    </div>
  );
}
