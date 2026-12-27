/** Public privacy policy page, linked from the login screen. */
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

const LAST_UPDATED = 'December 27, 2026';

const SECTIONS = [
  {
    title: 'Information we collect',
    body: [
      'Account details you give us when you register or are added as a trainer, lead or admin: your name, email address, phone number, LinkedIn ID, the name of the person who referred you, and your password.',
      'Work and payment records needed to run the program, such as trainer status, project assignments, payments and commission.',
      'Basic technical information, such as the browser you use and when you log in, used to keep the service secure and working.',
    ],
  },
  {
    title: 'How we use your information',
    body: [
      'To create and manage your account and let you log in.',
      'To onboard leads, manage trainers and their projects, and track payments and commission.',
      'To contact you about your account, onboarding or payments.',
      'To keep the service secure, prevent misuse and meet legal obligations.',
    ],
  },
  {
    title: 'How we protect your information',
    body: [
      'Passwords are stored encrypted. Access to personal data is limited to authorized admins who need it to run the program.',
      'If you choose "Remember me" on the login screen, your login details are saved in this browser on your device only. Turn it off, or log out and clear your browser storage, to remove them.',
    ],
  },
  {
    title: 'Sharing your information',
    body: [
      'We do not sell your personal information. We share it only with service providers that help us run the platform, when you ask us to, or when the law requires it.',
    ],
  },
  {
    title: 'How long we keep it',
    body: [
      'We keep your information for as long as your account is active or as needed to run the program, keep payment records and meet legal requirements. After that it is deleted or anonymized.',
    ],
  },
  {
    title: 'Your choices and rights',
    body: [
      'You can ask to see, correct or delete your personal information, or to close your account, by contacting your program admin.',
    ],
  },
  {
    title: 'Changes to this policy',
    body: [
      'We may update this policy from time to time. The date at the top of this page shows when it last changed.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-dvh bg-slate-50 px-4 py-8 lg:py-12">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500"
        >
          <ArrowLeft className="size-4" /> Back to login
        </Link>

        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-200/50 lg:p-10">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-100 text-indigo-600">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Privacy Policy</h1>
              <p className="text-sm text-slate-500">Last updated: {LAST_UPDATED}</p>
            </div>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-slate-600">
            This policy explains what information AI Trainer Hub collects, how we use it, and the
            choices you have. By using AI Trainer Hub you agree to this policy.
          </p>

          <div className="mt-8 space-y-8">
            {SECTIONS.map(({ title, body }) => (
              <section key={title}>
                <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
                  {body.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
