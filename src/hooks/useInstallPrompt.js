/**
 * Lets us show our own "Install app" button (Android / desktop Chrome & Edge).
 * Returns null when the browser can't install the app or it is already installed.
 */
import { useEffect, useState } from 'react';

export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(null);

  useEffect(() => {
    const capture = (event) => {
      event.preventDefault();
      setPromptEvent(event);
    };
    const clear = () => setPromptEvent(null);

    window.addEventListener('beforeinstallprompt', capture);
    window.addEventListener('appinstalled', clear);
    return () => {
      window.removeEventListener('beforeinstallprompt', capture);
      window.removeEventListener('appinstalled', clear);
    };
  }, []);

  if (!promptEvent) return null;

  return async function install() {
    promptEvent.prompt();
    await promptEvent.userChoice;
    setPromptEvent(null);
  };
}
