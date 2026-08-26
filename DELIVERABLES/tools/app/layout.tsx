import type { Metadata } from 'next';
import Link from 'next/link';
import ThemeToggle from '@/components/ui/ThemeToggle';
import './globals.css';

// Geist + Geist Mono via Google Fonts CDN (next/font doesn't ship Geist on 14.2.15).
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
      <body className="min-h-screen bg-canvas text-ink antialiased">
        {/* Header sticky — vetro cream con bordo --line */}
        <header className="sticky top-0 z-40 border-b border-line bg-canvas/70 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-sm font-medium tracking-tight text-ink"
            >
              <span className="icon-chip !h-6 !w-6 !border-0 bg-btn text-btn-ink">
                <span className="text-[10px] font-semibold">C</span>
              </span>
              <span className="text-[15px]">Calcolatori IT</span>
            </Link>

            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="hidden text-[12.5px] font-medium text-ink-2 transition hover:text-ink sm:inline"
              >
                Tool
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Main page content */}
        <div className="rise">{children}</div>

        {/* Footer 3-colonne */}
        <footer className="mx-auto mt-24 w-full max-w-6xl border-t border-line px-5 py-14 sm:px-8">
          <div className="grid gap-10 sm:grid-cols-3">
            <div>
              <p className="label-mono mb-4">Calcolatori</p>
              <ul className="space-y-2.5">
                {TOOLS_FOOTER.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/${t.id}/`}
                      className="text-[14px] text-ink-2 transition hover:text-ink"
                    >
                      {t.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="label-mono mb-4">Risorse</p>
              <ul className="space-y-2.5">
                {RESOURCES_FOOTER.map((r) => (
                  <li key={r.id}>
                    <Link
                      href={`#${r.id}`}
                      className="text-[14px] text-ink-2 transition hover:text-ink"
                    >
                      {r.label}
                      <span className="ml-1.5 text-[10px] text-ink-3">(coming soon)</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="label-mono mb-4">Disclaimer</p>
              <p className="text-[13px] leading-relaxed text-ink-2">
                Strumenti divulgativi e orientativi.{' '}
                <strong className="text-ink">Non costituiscono consulenza fiscale</strong>.
                Consulta un commercialista o patronato per il calcolo ufficiale.
              </p>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center gap-3 border-t border-line pt-8 text-center">
            <p className="text-[12.5px] text-ink-2">
              © {new Date().getFullYear()} Calcolatori IT — Made in Italy
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#"
                aria-label="GitHub (coming soon)"
                className="icon-chip !h-8 !w-8 transition hover:!border-ink"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
                  <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-1.1 1.2-.1 2.4 1.2 2.4 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.3-3.3-.1-.3-.6-1.6.1-3.3 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 3 .1 3.3.8.9 1.3 2 1.3 3.3 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3z" />
                </svg>
              </a>
              <a
                href="#"
                aria-label="LinkedIn (coming soon)"
                className="icon-chip !h-8 !w-8 transition hover:!border-ink"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
                  <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8 17H5.5v-7H8v7zM6.7 9.3a1.4 1.4 0 1 1 0-2.9 1.4 1.4 0 0 1 0 2.9zM18 17h-2.5v-3.6c0-.9-.3-1.5-1.1-1.5-.6 0-1 .4-1.2.9-.1.2-.1.4-.1.7V17H10.5v-7H13v1c.4-.6 1-1.4 2.6-1.4 1.9 0 3.4 1.2 3.4 3.9V17z" />
                </svg>
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}