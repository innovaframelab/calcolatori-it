/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: produce directory deployable to Cloudflare Pages (€0/mese).
  // Constraint: no server components, no API routes, no ISR, no dynamic = 'force-dynamic'.
  // Tutti i tool sono pre-renderizzati via generateStaticParams.
  output: 'export',
  // Workaround P0: la directory 'out' hardcoded da Next.js con `output: 'export'`
  // risulta locked (EBUSY) durante `rmdir out` in ambiente Windows quando un
  // processo esterno (File Explorer) tiene un handle aperto sul path. Impostando
  // `distDir` a un valore diverso da '.next', Next.js scrive l'export nella
  // directory specificata invece di 'out' (vedi next/dist/export/utils.js:
  // `hasCustomExportOutput` → `configOutDir = config.distDir`).
  // Impostiamo `distDir: 'public'` per coerenza con il deploy target
  // (Cloudflare Pages serve la cartella "public" come root).
  distDir: 'dist',
  // trailingSlash: true produce /calcolatore-tfr/index.html invece di
  // /calcolatore-tfr.html. URL più puliti (/calcolatore-tfr/), compatibile con
  // hosting statici che servono index.html di default (Cloudflare Pages, Netlify,
  // GitHub Pages).
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true
};

export default nextConfig;
