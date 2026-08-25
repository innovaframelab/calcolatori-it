#!/usr/bin/env node
/**
 * scripts/validate-configs.mjs
 *
 * Valida TUTTI i file data/tools/*.json a riga di comando senza dover
 * eseguire `next build`. Exit code 0 = ok, 1 = errori.
 *
 * Fa anche cross-validate che ogni relatedTools punti a slug esistenti.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const toolsDir = path.join(root, 'data', 'tools');

const files = fs.readdirSync(toolsDir).filter((f) => f.endsWith('.json'));
if (files.length === 0) {
  console.error(`❌ Nessun file JSON trovato in ${toolsDir}`);
  process.exit(1);
}

const errors = [];
const tools = [];

for (const file of files) {
  const full = path.join(toolsDir, file);
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(full, 'utf-8'));
  } catch (e) {
    errors.push(`❌ ${file}: JSON non valido — ${e.message}`);
    continue;
  }

  // Validazione minima (Zod richiede TS, qui facciamo assert manuali sui vincoli critici).
  const checks = [
    ['id', typeof raw.id === 'string' && /^[a-z0-9-]+$/.test(raw.id), 'kebab-case slug richiesto'],
    ['title', typeof raw.title === 'string' && raw.title.length >= 3, 'string min 3 caratteri'],
    ['computeId', typeof raw.computeId === 'string' && /^[a-z][a-zA-Z0-9]*$/.test(raw.computeId), 'camelCase id'],
    ['category', ['fiscale', 'lavoro', 'immobili', 'finanza', 'personale'].includes(raw.category), `categoria non valida: ${raw.category}`],
    ['inputs', Array.isArray(raw.inputs) && raw.inputs.length >= 1, 'almeno 1 input'],
    ['outputs', Array.isArray(raw.outputs) && raw.outputs.length >= 1, 'almeno 1 output'],
    ['seo.title', typeof raw.seo?.title === 'string', 'seo.title mancante'],
    ['seo.description', typeof raw.seo?.description === 'string', 'seo.description mancante'],
    ['publishedAt', /^\d{4}-\d{2}-\d{2}$/.test(raw.publishedAt ?? ''), 'data pubblicazione ISO 8601']
  ];

  for (const [field, ok, msg] of checks) {
    if (!ok) errors.push(`❌ ${file}: ${field} → ${msg}`);
  }

  if (Array.isArray(raw.relatedTools)) {
    for (const rel of raw.relatedTools) {
      const target = files.find((f) => f === `${rel}.json`);
      if (!target) errors.push(`❌ ${file}: relatedTools "${rel}" non esiste`);
    }
  }

  if (Array.isArray(raw.faq)) {
    if (raw.faq.length === 0) {
      console.warn(`⚠️  ${file}: FAQ array vuota (rich snippet rischio zero)`);
    }
  }

  tools.push({ id: raw.id, file });
}

if (errors.length > 0) {
  console.error('Validazione fallita:');
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}

console.log(`✅ ${tools.length} tool validati: ${tools.map((t) => t.id).join(', ')}`);
