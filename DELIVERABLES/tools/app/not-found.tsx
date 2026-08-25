import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="text-4xl font-bold text-slate-900">404</h1>
      <p className="mt-4 text-base text-slate-600">La pagina che stai cercando non esiste.</p>
      <Link href="/" className="mt-6 text-brand-600 hover:text-brand-700">
        Torna alla home
      </Link>
    </main>
  );
}
