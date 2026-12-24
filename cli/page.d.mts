export function onePage(html: string, base: string, get: (url: string) => Promise<string>, options?: { maxBytes?: number }): Promise<{ html: string; missing: string[]; title: string | null }>
export function sitemapUrls(xml: string): string[]
