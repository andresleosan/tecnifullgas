import { useEffect, useRef, useState } from 'react';
import { createAnalytics } from '../utils/analytics';

const choiceClass =
  'min-h-11 rounded-lg border border-white/40 bg-white/5 px-2 text-sm font-semibold text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
const policyLinkClass =
  'inline-flex min-h-6 items-center rounded-sm underline decoration-white/50 underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

export default function AnalyticsConsent({ measurementId }: { measurementId: string }) {
  const analyticsRef = useRef<ReturnType<typeof createAnalytics> | null>(null);
  const privacyButtonRef = useRef<HTMLButtonElement | null>(null);
  const noticeHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const openedFromHashRef = useRef(false);
  const restoreFocusRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!/^G-[A-Z0-9]+$/.test(measurementId)) return;
    const analytics = createAnalytics(measurementId);
    analyticsRef.current = analytics;
    const openFromHash = () => {
      if (window.location.hash !== '#preferencias-privacidad') return;
      openedFromHashRef.current = true;
      setExpanded(true);
      noticeHeadingRef.current?.focus();
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    };
    if (window.location.hash === '#preferencias-privacidad') openedFromHashRef.current = true;
    setExpanded(analytics.getChoice() === null || openedFromHashRef.current);
    setReady(true);
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
    return () => {
      window.removeEventListener('hashchange', openFromHash);
      analytics.destroy();
      analyticsRef.current = null;
    };
  }, [measurementId]);

  useEffect(() => {
    if (!ready) return;
    if (expanded) noticeHeadingRef.current?.focus();
    else if (restoreFocusRef.current) {
      privacyButtonRef.current?.focus();
      restoreFocusRef.current = false;
    }
  }, [ready, expanded]);

  if (!ready) return null;

  const choose = (choice: 'accepted' | 'rejected') => {
    analyticsRef.current?.setChoice(choice);
    openedFromHashRef.current = false;
    restoreFocusRef.current = true;
    setExpanded(false);
  };

  if (!expanded) {
    return (
      <button
        ref={privacyButtonRef}
        type="button"
        onClick={() => setExpanded(true)}
        className="fixed bottom-5 left-4 z-40 min-h-10 rounded-full border border-white/30 bg-tf-dark px-4 text-sm font-medium text-white hover:bg-tf-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tf-accent"
        aria-label="Cambiar preferencias de privacidad"
      >
        Privacidad
      </button>
    );
  }

  return (
    <section
      aria-labelledby="analytics-consent-title"
      aria-describedby="analytics-consent-description"
      className="fixed bottom-24 left-4 right-4 z-40 max-h-[calc(100dvh-7rem)] max-w-[22rem] overflow-y-auto rounded-xl border border-white/25 bg-tf-dark p-4 text-white sm:bottom-5 sm:right-auto sm:max-h-[calc(100dvh-2.5rem)]"
    >
      <h2 ref={noticeHeadingRef} tabIndex={-1} id="analytics-consent-title" className="text-base font-bold focus:outline-none">
        Privacidad y estadísticas
      </h2>
      <p id="analytics-consent-description" className="mt-1 text-sm leading-5 text-blue-100">
        Con tu permiso, Google Analytics mide visitas y clics en WhatsApp.
        Puedes seguir sin aceptar.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => choose('accepted')} className={choiceClass}>
          Aceptar
        </button>
        <button type="button" onClick={() => choose('rejected')} className={choiceClass}>
          Rechazar
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 text-sm text-blue-100">
        <a href="/privacidad" className={policyLinkClass}>Privacidad</a>
        <a href="/cookies" className={policyLinkClass}>Cookies</a>
        <a href="/terminos" className={policyLinkClass}>Términos</a>
      </div>
    </section>
  );
}
