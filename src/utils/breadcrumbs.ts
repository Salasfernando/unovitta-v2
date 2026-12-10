const SITE_URL = 'https://www.unovitta.com.br';

export interface BreadcrumbItem {
  name: string;
  /** Site path with trailing slash, e.g. `/blog/`. */
  path: string;
}

export const absoluteUrl = (path: string): string => new URL(path, SITE_URL).href;

export const buildBreadcrumbSchema = (items: BreadcrumbItem[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});
