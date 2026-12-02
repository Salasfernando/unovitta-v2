import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { createServer } from 'vite';
import { lastContentChange, pageMarkdown } from './site-content.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const siteOrigin = 'https://www.unovitta.com.br';
const outputDirectory = path.join(projectRoot, 'dist');

const sitemap = await readFile(path.join(projectRoot, 'public/sitemap.xml'), 'utf8');
const routePaths = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)]
  .map(([, loc]) => new URL(loc.trim()))
  .filter(url => url.origin === siteOrigin)
  .map(url => url.pathname);

if (routePaths.length === 0) {
  throw new Error('Nenhuma URL válida foi encontrada em public/sitemap.xml.');
}

const vite = await createServer({
  root: projectRoot,
  configFile: path.join(projectRoot, 'vite.config.ts'),
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
});

try {
  const { ServerStyleSheet } = await vite.ssrLoadModule('/src/ssr/styledComponents.ts');
  const { AppShell } = await vite.ssrLoadModule('/src/App.tsx');
  const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');

  const prerenderPaths = [...new Set([...routePaths, '/__unovitta_not_found__'])];

  for (const routePath of prerenderPaths) {
    const sheet = new ServerStyleSheet();
    const app = React.createElement(
        StaticRouter,
        { location: routePath },
        React.createElement(AppShell),
    );

    const { markup, styles } = await renderRoute(app, sheet, new ServerStyleSheet());
    const rootMarkupStart = markup.indexOf('<div');

    if (rootMarkupStart < 0) {
      throw new Error(`A renderização de ${routePath} não produziu o conteúdo da aplicação.`);
    }

    const headMarkup = markup.slice(0, rootMarkupStart);
    const appMarkup = markup.slice(rootMarkupStart);
    const renderedDocument = template
      .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
      .replace(/<meta\b[^>]*\bdata-seo="true"[^>]*>\s*/gi, '')
      .replace(/<link\b[^>]*\bdata-seo="true"[^>]*>\s*/gi, '')
      .replace('<div id="root"></div>', `<div id="root">${appMarkup}</div>`)
      .replace('</head>', `${headMarkup}${styles}</head>`);

    if (!renderedDocument.includes(`<div id="root">${appMarkup}</div>`)) {
      throw new Error(`Não foi possível inserir o HTML pré-renderizado para ${routePath}.`);
    }

    const routeSegments = routePath.split('/').filter(Boolean);
    const pageDirectory = path.join(outputDirectory, ...routeSegments);
    const isNotFoundPage = routePath === '/__unovitta_not_found__';
    const outputPath = isNotFoundPage
      ? path.join(outputDirectory, '404.html')
      : routePath === '/'
        ? path.join(outputDirectory, 'index.html')
        : path.join(pageDirectory, 'index.html');

    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, renderedDocument, 'utf8');
    if (!isNotFoundPage) {
      await writeFile(path.join(pageDirectory, 'index.md'), pageMarkdown(renderedDocument, `${siteOrigin}${routePath}`), 'utf8');
    }
    sheet.seal();
    console.log(`Pré-renderizada: ${isNotFoundPage ? '/404.html' : routePath}`);
  }
  const datedSitemap = sitemap.replace(/<url>([\s\S]*?)<\/url>/g, (entry, body) => {
    const loc = body.match(/<loc>\s*([^<]+)\s*<\/loc>/)?.[1];
    if (!loc) return entry;
    const modified = lastContentChange(projectRoot, new URL(loc).pathname);
    return modified ? entry.replace('</loc>', `</loc>\n    <lastmod>${modified}</lastmod>`) : entry;
  });
  await writeFile(path.join(outputDirectory, 'sitemap.xml'), datedSitemap, 'utf8');
} finally {
  await vite.close();
}

async function renderRoute(app, sheet, preparationSheet) {
  let renderError;
  try {
    const { prelude, postponed } = await prerenderToNodeStream(preparationSheet.collectStyles(app), {
      onError(error) {
        renderError = error;
      },
    });
    // Drain the preparation pass so all lazy modules have resolved.
    for await (const chunk of prelude) void chunk;
    if (renderError) throw renderError;
    if (postponed) throw new Error('A pré-renderização deixou conteúdo pendente.');
  } finally {
    preparationSheet.seal();
  }

  // Resolve every lazy boundary before the final non-streaming render. This also
  // avoids embedding React's streamed reveal scripts in a static document.
  const markup = renderToString(sheet.collectStyles(app));
  if (/<!--\$[?!]-->|id="S:/.test(markup)) {
    throw new Error('O HTML estático não pode conter fallbacks de streaming.');
  }
  return { markup, styles: sheet.getStyleTags() };
}
