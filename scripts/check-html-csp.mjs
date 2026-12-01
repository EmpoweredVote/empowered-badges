#!/usr/bin/env node
// Every HTML page this site serves must carry no inline script (security audit F6-03).
//
// Run: npm run check:csp   (no network, < 1s)
//
// The site's Content-Security-Policy allows script FILES from this site and named hosts
// only. An inline <script> body, an on*= event-handler attribute or a javascript: URL is
// blocked under it, and the page's buttons stop working. This check scans index.html and
// every public/*.html. It failed on the old public/payment-in-lieu.html (one inline script,
// 11 onclick= handlers) and passes now. Its first case is a positive control: a planted
// page must be flagged, or the scan is blind and nothing it says can be trusted.
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

export function problems(html) {
  const out = []
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1], body = m[2].trim()
    if (/type=["']?application\/(ld\+)?json/i.test(attrs)) continue
    if (body) out.push(`inline <script> body: ${body.slice(0, 50).replace(/\s+/g, ' ')}…`)
    if (!/\bsrc=/i.test(attrs)) out.push('<script> without src')
  }
  for (const m of html.matchAll(/<[a-z][^>]*\s(on[a-z]+)\s*=/gi)) out.push(`inline handler ${m[1]}=`)
  for (const m of html.matchAll(/(href|src|action)\s*=\s*["']\s*javascript:/gi)) out.push(`javascript: URL in ${m[1]}`)
  return out
}

let failed = 0
const control = problems('<button onclick="x()">x</button><script>alert(1)</script><a href="javascript:void 0">a</a>')
if (control.length !== 4) { console.log(`FAIL control: planted page gave ${control.length} problems, expected 4`); failed++ }
else console.log('PASS control: planted page flagged (4 problems)')

const pages = ['index.html', ...readdirSync(join(root, 'public')).filter((f) => f.endsWith('.html')).map((f) => `public/${f}`)]
for (const p of pages) {
  const found = problems(readFileSync(join(root, p), 'utf8'))
  if (found.length) { failed++; console.log(`FAIL ${p}: ${found.length} problem(s)`); for (const f of [...new Set(found)]) console.log(`       ${f}`) }
  else console.log(`PASS ${p}`)
}
process.exit(failed ? 1 : 0)
