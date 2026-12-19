/**
 * Buttons that open the Greenlight portal.
 * Greenlight does not allow being shown inside another site (its pages send
 * X-Frame-Options: DENY / SAMEORIGIN, so browsers block an iframe). Instead it
 * opens in a window docked beside this app, or in a new tab.
 */
import { useRef } from 'react';
import { AppWindow, ExternalLink, Info, PanelRight } from 'lucide-react';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

/** The portal start page; it sends you to the login page with a fresh login link. */
export const GREENLIGHT_URL = 'https://portal.greenlight.ai/';

/** loginEmail: shown as "Log in with ..." when known (a trainer's Greenlite email). */
export default function GreenlightLauncher({ loginEmail }) {
  const docked = useRef(null);

  function openDocked() {
    if (docked.current && !docked.current.closed) {
      docked.current.focus();
      return;
    }
    const { availWidth, availHeight } = window.screen;
    const width = Math.round(availWidth / 2);
    docked.current = window.open(
      GREENLIGHT_URL,
      'greenlight',
      `popup,width=${width},height=${availHeight},left=${availWidth - width},top=0`,
    );
    if (!docked.current) window.open(GREENLIGHT_URL, '_blank', 'noopener'); // popup blocked
  }

  return (
    <Card className="overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-indigo-50">
      <div className="flex flex-col items-center gap-5 px-2 py-8 text-center sm:py-12">
        <div className="grid size-16 place-items-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">
          <AppWindow className="size-8" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Greenlight portal</h2>
          <p className="mt-1 font-mono text-xs text-slate-500">portal.greenlight.ai</p>
          {loginEmail && (
            <p className="mt-2 text-sm text-slate-600">
              Log in with <span className="font-semibold text-slate-900">{loginEmail}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Button icon={PanelRight} onClick={openDocked} className="hidden lg:inline-flex">
            Open beside this app
          </Button>
          <a
            href={GREENLIGHT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm ring-1 ring-slate-300 hover:bg-slate-50"
          >
            <ExternalLink className="size-4" aria-hidden="true" /> Open in new tab
          </a>
        </div>

        <p className="flex max-w-lg items-start gap-2 rounded-lg bg-white/80 px-3 py-2 text-left text-xs text-slate-500 ring-1 ring-slate-200">
          <Info className="mt-0.5 size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          Greenlight does not allow its site to be shown inside other apps, so it opens in its own window. “Open beside
          this app” puts it on the right half of your screen.
        </p>
      </div>
    </Card>
  );
}
