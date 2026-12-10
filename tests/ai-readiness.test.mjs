import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pageMarkdown, lastContentChange } from '../scripts/site-content.mjs';
import { clinicInformationTool, registerClinicTool } from '../src/utils/agentTools.ts';

test('Markdown preserves primary content and contact destinations, omitting executable markup and navigation', () => {
  const output = pageMarkdown('<nav>Navigation only</nav><main><h1>Clínica &amp; cuidado</h1><p>Conteúdo <strong>real</strong>.</p><a href="/contato/">Contato</a><a href="tel:+556134794514">Ligar</a><script>privateCode()</script><svg>decorative</svg></main><footer>Footer only</footer>', 'https://www.unovitta.com.br/');
  assert.match(output, /# Clínica & cuidado/);
  assert.match(output, /Conteúdo real\./);
  assert.match(output, /\[Contato\]\(https:\/\/www.unovitta.com.br\/contato\/\)/);
  assert.match(output, /tel:\+556134794514/);
  assert.doesNotMatch(output, /privateCode|decorative|Navigation only|Footer only|<script/);
  assert.throws(() => pageMarkdown('<nav>Only navigation</nav>', 'https://www.unovitta.com.br/'));
});

test('Clinic tool returns only public facts and cannot mutate the next result', () => {
  const info = clinicInformationTool.execute();
  assert.equal(info.telephone, '+556134794514');
  assert.equal(info.contact, 'https://www.unovitta.com.br/contato/');
  assert.equal(info.treatments.length, 4);
  assert.equal(clinicInformationTool.annotations.readOnlyHint, true);
  info.address.streetAddress = 'Changed by caller';
  assert.notEqual(clinicInformationTool.execute().address.streetAddress, info.address.streetAddress);
});

test('WebMCP works without browser support and releases its registration on cleanup', () => {
  assert.doesNotThrow(() => registerClinicTool(undefined)());
  let captured;
  const cleanup = registerClinicTool({ registerTool(tool, options) { captured = { tool, signal: options.signal }; } });
  assert.equal(captured.tool.name, 'get_clinic_information');
  assert.equal(captured.signal.aborted, false);
  cleanup();
  assert.equal(captured.signal.aborted, true);
  assert.doesNotThrow(() => registerClinicTool({ registerTool() { throw new Error('Unsupported API'); } })());
});

test('Every published route has content Markdown, an alternate, and a real Git modification date', async () => {
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  assert.equal(entries.length, 19);
  for (const [, entry] of entries) {
    const url = new URL(entry.match(/<loc>(.*?)<\/loc>/)[1]);
    const directory = path.join('dist', url.pathname);
    const html = await readFile(path.join(directory, 'index.html'), 'utf8');
    const markdown = await readFile(path.join(directory, 'index.md'), 'utf8');
    assert.match(markdown, /\n# /, url.pathname);
    assert.ok(markdown.includes(`Fonte: ${url.href}`), url.pathname);
    assert.ok(html.includes(`type="text/markdown" href="${url.href}index.md"`), url.pathname);
    assert.equal(entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1], lastContentChange(process.cwd(), url.pathname));
  }
});

test('Internal page links point directly to sitemap canonicals, and every page is reachable', async () => {
  const sitemap = await readFile('dist/sitemap.xml', 'utf8');
  const canonicals = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url));
  const inbound = new Set();
  for (const canonical of canonicals) {
    const page = new URL(canonical);
    const html = await readFile(path.join('dist', page.pathname, 'index.html'), 'utf8');
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`), canonical);
    assert.ok(html.includes('name="robots" content="index, follow"'), canonical);
    for (const [, rawHref] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const destination = new URL(rawHref.replace(/&amp;/g, '&'), canonical);
      if (destination.origin !== page.origin || /\.[^/]+$/.test(destination.pathname)) continue;
      // Search strings and fragments do not change the canonical path target.
      const target = `${destination.origin}${destination.pathname}`;
      assert.ok(canonicals.has(target), `${canonical} links to noncanonical or missing page ${destination.href}`);
      inbound.add(target);
    }
    if (page.pathname.startsWith('/blog/') && page.pathname !== '/blog/') {
      const schemas = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
        .flatMap(([, json]) => JSON.parse(json));
      const article = schemas.find(node => node['@type'] === 'BlogPosting');
      assert.equal(article?.mainEntityOfPage['@id'], canonical);
    }
  }
  assert.deepEqual([...canonicals].filter(url => !inbound.has(url)), [], 'Sitemap pages must have incoming links');
});
