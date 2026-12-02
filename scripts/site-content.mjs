import { execFileSync } from 'node:child_process';

export function contentPaths(routePath) {
  const shared = ['index.html', 'src/App.tsx', 'src/styles', 'src/components/layout', 'src/components/SEO', 'src/components/ui', 'src/components/PrivacyConsentBanner'];
  const page = routePath === '/' ? ['src/pages/Home', 'src/components/sections', 'src/data/clinic.ts', 'public/images']
    : routePath.startsWith('/blog/') && routePath !== '/blog/' ? ['src/pages/BlogPost']
      : routePath.startsWith('/servicos/') && routePath !== '/servicos/' ? ['src/pages/Treatment']
        : routePath === '/contato/' ? ['src/pages/Contact', 'src/components/sections/Contact']
          : routePath === '/sobre/' ? ['src/pages/About']
            : routePath === '/servicos/' ? ['src/pages/Services']
              : routePath === '/blog/' ? ['src/pages/Blog']
                : ['src/pages/PrivacyPolicy'];
  return [...shared, ...page];
}

export function lastContentChange(projectRoot, routePath) {
  try {
    const date = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...contentPaths(routePath)], {
      cwd: projectRoot, encoding: 'utf8', windowsHide: true,
    }).trim();
    // Never substitute the build time for an unknown content modification date.
    return /^\d{4}-\d{2}-\d{2}T/.test(date) && Number.isFinite(Date.parse(date)) ? date : null;
  } catch {
    return null;
  }
}

function decode(text) {
  return text.replace(/&#(x[0-9a-f]+|\d+);/gi, (_, code) => String.fromCodePoint(code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : Number(code)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, name) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' })[name]);
}

export function pageMarkdown(html, canonical) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
  if (!main) throw new Error(`Missing primary content: ${canonical}`);
  const plain = text => decode(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  const content = main
    .replace(/<(script|style|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => {
      const text = plain(label);
      const url = new URL(decode(href), canonical);
      if (!['https:', 'http:', 'tel:', 'mailto:'].includes(url.protocol)) return text;
      return text ? `\n\n[${text}](${url.href})\n\n` : '';
    })
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level, text) => `\n\n${'#'.repeat(Number(level))} ${plain(text)}\n\n`)
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<\/(p|div|section|article|blockquote|ul|ol|form|header|details|summary)>/gi, '\n\n')
    .replace(/<[^>]+>/g, ' ');
  return `Fonte: ${canonical}\n\n${decode(content).replace(/[ \t]+/g, ' ').replace(/ +([,.!?;:])/g, '$1').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}
