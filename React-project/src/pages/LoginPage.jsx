/** One login screen, three modes: AI Trainer (Greenlite email + password), Lead, or Admin. */
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ChartNoAxesCombined, HandCoins, ShieldCheck, Users } from 'lucide-react';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import FormField from '../components/ui/FormField';
import Segmented from '../components/ui/Segmented';
import Modal from '../components/ui/Modal';
import FormActions from '../components/ui/FormActions';
import { useAuth } from '../auth/AuthContext';
import { homePathFor } from '../auth/homePath';
import { useForm } from '../hooks/useForm';
import { leadsApi } from '../api/leadsApi';

const MODES = {
  trainer: { label: 'AI Trainer', emailLabel: 'Greenlite email', passwordLabel: 'Greenlite password' },
  lead: { label: 'Lead', emailLabel: 'Email', passwordLabel: 'Password' },
  admin: { label: 'Admin', emailLabel: 'Email', passwordLabel: 'Password' },
};

const MODE_OPTIONS = Object.entries(MODES).map(([value, { label }]) => ({ value, label }));

const HIGHLIGHTS = [
  { icon: Users, text: 'Every trainer, status and project in one place' },
  { icon: HandCoins, text: 'Payments and commission tracked end to end' },
  { icon: ChartNoAxesCombined, text: 'Dashboard with the numbers that matter' },
];

const REMEMBERED_LOGIN_KEY = 'ai_trainer_remembered_login';

function readRememberedLogin() {
  try {
    const saved = JSON.parse(localStorage.getItem(REMEMBERED_LOGIN_KEY));
    if (!saved?.email || !saved?.password) return null;
    return saved;
  } catch {
    return null;
  }
}

function saveRememberedLogin(mode, email, password) {
  localStorage.setItem(
    REMEMBERED_LOGIN_KEY,
    JSON.stringify({ mode, email, password }),
  );
}

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [rememberedLogin] = useState(readRememberedLogin);
  const [mode, setMode] = useState(
    rememberedLogin && MODES[rememberedLogin.mode] ? rememberedLogin.mode : 'trainer',
  );
  const [rememberMe, setRememberMe] = useState(Boolean(rememberedLogin));
  const [registerOpen, setRegisterOpen] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const autoLoginAttempted = useRef(false);

  const form = useForm(
    {
      email: rememberedLogin?.email ?? '',
      password: rememberedLogin?.password ?? '',
    },
    async (values) => {
      const loggedInUser = await login(mode, {
        email: values.email,
        password: values.password,
      });

      if (rememberMe) {
        saveRememberedLogin(mode, values.email, values.password);
      } else {
        localStorage.removeItem(REMEMBERED_LOGIN_KEY);
      }

      navigate(homePathFor(loggedInUser), { replace: true });
    },
  );

  const registerForm = useForm(
    { name: '', email: '', phone: '', linkedinId: '', referralName: '', password: '' },
    async (values) => {
      await leadsApi.register(values);
      setRegistrationComplete(true);
      setMode('lead');
      form.setValue('email', values.email);
      form.setValue('password', values.password);
    },
  );

  useEffect(() => {
    if (!rememberedLogin || user || autoLoginAttempted.current) return;
    autoLoginAttempted.current = true;

    login(rememberedLogin.mode, {
      email: rememberedLogin.email,
      password: rememberedLogin.password,
    })
      .then((loggedInUser) => {
        navigate(homePathFor(loggedInUser), { replace: true });
      })
      .catch(() => {
        localStorage.removeItem(REMEMBERED_LOGIN_KEY);
        setRememberMe(false);
      });
  }, [rememberedLogin, user, login, navigate]);

  if (user) return <Navigate to={homePathFor(user)} replace />;

  const { emailLabel, passwordLabel } = MODES[mode];

  return (
    <div className="login-page grid min-h-dvh lg:grid-cols-2">
      {/* Brand panel (desktop) */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -top-24 -right-24 size-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-violet-400/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-10 rounded-xl ring-2 ring-white/30" />
          <span className="text-lg font-bold">AI Trainer Hub</span>
        </div>

        <div className="relative">
          <h2 className="text-2xl leading-tight font-bold">
            Manage your AI trainers,
            <br />
            from lead to payout.
          </h2>
          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-indigo-100">
                <span className="grid size-9 place-items-center rounded-lg bg-white/15">
                  <Icon className="size-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative flex items-center gap-2 text-sm text-indigo-200">
          <ShieldCheck className="size-4" /> Passwords are stored encrypted.
        </p>
      </aside>

      {/* Form */}
      <main className="login-main flex min-h-dvh items-center justify-center bg-slate-50 px-4 py-8 lg:px-5 lg:py-10">
        <form onSubmit={form.handleSubmit} noValidate className="w-full max-w-sm">
          <div className="login-heading mb-6 flex flex-col items-center text-center lg:mb-8 lg:items-start lg:text-left">
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="mb-4 size-14 lg:size-12" />
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 lg:text-lg">Welcome back</h1>
            <p className="mt-1 text-sm text-slate-500 lg:text-xs">Log in to continue</p>
          </div>

          <div className="login-card grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xl shadow-slate-200/50 lg:gap-5 lg:p-6">
            <Segmented options={MODE_OPTIONS} value={mode} onChange={setMode} label="Log in as" className="w-full" />

            <Alert>{form.formError}</Alert>

            <FormField
              label={emailLabel}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="username"
              value={form.values.email}
              onChange={form.handleChange}
              error={form.errors.email}
            />
            <FormField
              label={passwordLabel}
              name="password"
              type="password"
              autoComplete="current-password"
              value={form.values.password}
              onChange={form.handleChange}
              error={form.errors.password}
            />

            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
              />
              Remember me
            </label>

            <Button type="submit" disabled={form.submitting} className="w-full">
              {form.submitting ? 'Logging in…' : 'Log in'}
            </Button>

            {mode === 'lead' && (
              <p className="text-center text-sm text-slate-500">
                New lead?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setRegistrationComplete(false);
                    setRegisterOpen(true);
                  }}
                  className="font-semibold text-indigo-600 hover:text-indigo-500"
                >
                  Register as a lead
                </button>
              </p>
            )}
          </div>

          <p className="mt-4 text-center text-xs text-slate-500">
            By logging in you agree to our{' '}
            <Link to="/privacy-policy" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Privacy Policy
            </Link>
          </p>
        </form>
      </main>

      {registerOpen && (
        <Modal
          title="Register as a lead"
          size="sm"
          onClose={() => setRegisterOpen(false)}
        >
          {registrationComplete ? (
            <div className="grid grid-cols-1 gap-5 text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                <ShieldCheck className="size-6" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900">Registration complete</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Your lead account is ready. Log in to view your onboarding steps.
                </p>
              </div>
              <Button onClick={() => setRegisterOpen(false)} className="w-full">
                Continue to lead login
              </Button>
            </div>
          ) : (
            <form onSubmit={registerForm.handleSubmit} noValidate className="grid grid-cols-1 gap-4">
              <Alert>{registerForm.formError}</Alert>
              <FormField
                label="Full name"
                name="name"
                value={registerForm.values.name}
                onChange={registerForm.handleChange}
                error={registerForm.errors.name}
                required
              />
              <FormField
                label="Email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={registerForm.values.email}
                onChange={registerForm.handleChange}
                error={registerForm.errors.email}
                required
              />
              <FormField
                label="Phone"
                name="phone"
                type="tel"
                inputMode="tel"
                value={registerForm.values.phone}
                onChange={registerForm.handleChange}
                error={registerForm.errors.phone}
              />
              <FormField
                label="LinkedIn ID"
                name="linkedinId"
                value={registerForm.values.linkedinId}
                onChange={registerForm.handleChange}
                error={registerForm.errors.linkedinId}
              />
              <FormField
                label="Referred by"
                name="referralName"
                placeholder="Name of the person who referred you"
                hint="Enter the name of the person who referred you"
                value={registerForm.values.referralName}
                onChange={registerForm.handleChange}
                error={registerForm.errors.referralName}
              />
              <FormField
                label="Password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={registerForm.values.password}
                onChange={registerForm.handleChange}
                error={registerForm.errors.password}
                required
              />
              <FormActions
                onCancel={() => setRegisterOpen(false)}
                submitting={registerForm.submitting}
                submitLabel="Register lead"
                submittingLabel="Registering…"
              />
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
