/**
 * A web page as one HTML document (RES-270): its stylesheets put inside it, in order, and its scripts taken out, so it can
 * be scored without a browser. The connector uses this for public pages and the command line for local ones; each brings
 * its own `get`, because what may be fetched differs.
 */

const LINK = /<link\b[^>]*>/gi
const attr = (tag, name) => {
  const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag)
  return m ? (m[1] ?? m[2] ?? m[3]).replace(/&amp;/g, "&") : null
}
const IMPORT = /@import\s+(?:url\(\s*)?(?:"([^"]+)"|'([^']+)'|([^"'\s)]+))\s*\)?([^;{}]*);/gi
const MAX_SHEETS = 40

const absolute = (href, base) => {
  try {
    return new URL(href, base).href
  } catch {
    return null
  }
}

/**
 * get(url) returns the text, or throws. Returns the page, the stylesheets that couldn't be read, and its title.
 * maxBytes covers the page and its CSS together; what goes over is left out and listed as missing.
 */
export async function onePage(html, base, get, { maxBytes = 1_000_000 } = {}) {
  const missing = []
  let sheets = 0
  let left = maxBytes - Buffer.byteLength(html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, ""))
  if (left < 0) throw new Error(`The page is over ${Math.round(maxBytes / 1000)} KB.`)
  const read = async (href, from, depth) => {
    const url = absolute(href, from)
    if (!url || ++sheets > MAX_SHEETS) return void missing.push(href)
    let css
    try {
      css = await get(url)
    } catch {
      return void missing.push(url)
    }
    left -= Buffer.byteLength(css)
    if (left < 0) return void missing.push(url)
    const out = []
    let at = 0
    for (const m of css.matchAll(IMPORT)) {
      const inner = depth < 2 ? await read(m[1] ?? m[2] ?? m[3], url, depth + 1) : void missing.push(m[1] ?? m[2] ?? m[3])
      const rest = m[4].trim(), layer = /^layer(?:\(([^)]*)\))?/i.exec(rest), media = (layer ? rest.slice(layer[0].length) : rest).trim()
      let text = inner ?? ""
      if (text && media) text = `@media ${media}{${text}}`
      if (text && layer) text = `@layer ${layer[1] ?? ""}{${text}}`
      out.push(css.slice(at, m.index), text)
      at = m.index + m[0].length
    }
    return out.join("") + css.slice(at)
  }
  const root = absolute(attr(/<base\b[^>]*>/i.exec(html)?.[0] ?? "", "href") ?? "", base) ?? base
  const parts = []
  let at = 0
  for (const m of html.matchAll(LINK)) {
    const tag = m[0], rel = (attr(tag, "rel") ?? "").toLowerCase().split(/\s+/), href = attr(tag, "href")
    if (!rel.includes("stylesheet") || rel.includes("alternate") || !href) continue
    const css = await read(href, root, 0), media = attr(tag, "media")
    parts.push(html.slice(at, m.index), css === undefined ? "" : `<style${media ? ` media="${media.replace(/"/g, "&quot;")}"` : ""}>${css.replace(/<\/style/gi, "<\\/style")}</style>`)
    at = m.index + tag.length
  }
  const title = /<title\b[^>]*>([^<]*)<\/title>/i.exec(html)?.[1].replace(/\s+/g, " ").trim().slice(0, 120) || null
  return { html: parts.join("") + html.slice(at), missing, title }
}

/** The pages a sitemap lists. */
export const sitemapUrls = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, "&"))
