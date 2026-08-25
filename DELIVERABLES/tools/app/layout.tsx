import type { Metadata } from 'next';
import Link from 'next/link';
import ThemeToggle from '@/components/ui/ThemeToggle';
import './globals.css';

// NOTE: next/font/google in Next.js 14.2.15 doesn't ship Geist.
// Loading via CDN <link> in <head> (same approach as the design mockup).
const geistStylesheet =
  'https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Geist+Mono:wght@300..600&display=swap';

// Script inline per applicare il tema PRIMA della hydration.
const themeBootstrapScript = `
(function () {
  try {
    var saved = window.localStorage.getItem('calcolatori-it:theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`;

// I link "Footer" sono dichiarati server-side qui per evitare di richiedere loadAllTools.
const TOOLS_FOOTER = [
  { id: 'calcolatore-tfr', label: 'Calcolatore TFR' },
  { id: 'calcolo-imu', label: 'Calcolo IMU 2026' }
];
const RESOURCES_FOOTER = [
  { id: 'privacy', label: 'Privacy' },
  { id: 'about', label: 'About' }
];

export const metadata: Metadata = {
  metadataBase: new URL('https://calcolatori.it'),
  title: {
    default: 'Calcolatori IT — Calcolatori finanziari e fiscali italiani',
    template: '%s | Calcolatori IT'
  },
  description:
    'Strumenti gratuiti per il calcolo di TFR, IMU e altri calcoli finanziari e fiscali italiani. Aggiornati al 2026.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" data-theme="light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={geistStylesheet} />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
      </head>
      <body className="radial-glow min-h-screen bg-base text-primary-fg antialiased">
        {/* Header sticky */}
        <header className="sticky top-0 z-40 border-b border-glass bg-base/70 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-primary-fg"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br from-accent to-accent-hover text-xs font-bold text-[color:var(--accent-foreground)] shadow-[0_0_12px_var(--accent-glow)]">
                C
              </span>
              <span className="font-serif text-base sm:text-lg">Calcolatori IT</span>
            </Link>

            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="hidden text-xs font-medium text-secondary-fg transition hover:text-primary-fg sm:inline"
              >
                Tool
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Page transition wrapper — fade-in su ogni navigazione (Next.js trigger automatico). */}
        <div className="page-transition">{children}</div>

        {/* Footer 3-colonne */}
        <footer className="mx-auto mt-16 w-full max-w-5xl border-t border-glass px-4 py-10 sm:px-6">
          <div className="grid gap-8 text-sm sm:grid-cols-3">
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-tertiary-fg">
                Calcolatori
              </h3>
              <ul className="space-y-2">
                {TOOLS_FOOTER.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/${t.id}/`}
                      className="text-secondary-fg transition hover:text-accent"
                    >
                      {t.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-tertiary-fg">
                Risorse
              </h3>
              <ul className="space-y-2">
                {RESOURCES_FOOTER.map((r) => (
                  <li key={r.id}>
                    <Link
                      href={`#${r.id}`}
                      className="text-secondary-fg transition hover:text-accent"
                    >
                      {r.label}
                      <span className="ml-1 text-[10px] text-tertiary-fg">(coming soon)</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-tertiary-fg">
                Disclaimer
              </h3>
              <p className="text-xs leading-relaxed text-tertiary-fg">
                Strumenti divulgativi e orientativi.{' '}
                <strong className="text-secondary-fg">Non costituiscono consulenza fiscale</strong>.
                Consulta un commercialista o patronato per il calcolo ufficiale.
              </p>
              <div className="mt-4 flex items-center gap-3">
                <a
                  href="#"
                  aria-label="GitHub (coming soon)"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-glass bg-surface text-tertiary-fg transition hover:border-accent hover:text-accent"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
                    <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-1.1 1.2-.1 2.4 1.2 2.4 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.3-3.3-.1-.3-.6-1.6.1-3.3 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 3 .1 3.3.8.9 1.3 2 1.3 3.3 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3z" />
                  </svg>
                </a>
                <a
                  href="#"
                  aria-label="LinkedIn (coming soon)"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-glass bg-surface text-tertiary-fg transition hover:border-accent hover:text-accent"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
                    <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8 17H5.5v-7H8v7zM6.7 9.3a1.4 1.4 0 1 1 0-2.9 1.4 1.4 0 0 1 0 2.9zM18 17h-2.5v-3.6c0-.9-.3-1.5-1.1-1.5-.6 0-1 .4-1.2.9-.1.2-.1.4-.1.7V17H10.5v-7H13v1c.4-.6 1-1.4 2.6-1.4 1.9 0 3.4 1.2 3.4 3.9V17z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-glass pt-6 text-center text-xs">
            <p className="text-secondary-fg">
              © {new Date().getFullYear()} Calcolatori IT —{' '}
              <span className="text-accent">Made with ❤️ in Italy</span>
            </p>
            <p className="mt-2 text-tertiary-fg">
              Strumenti finanziari e fiscali per il mercato italiano.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
