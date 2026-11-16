/**
 * Sanitizador do conteúdo dos artigos no navegador (segunda camada — o backend já sanitiza ao salvar).
 * Espelha a política do backend: backend/src/common/content/content-policy.ts
 */
const ALLOWED_TAGS = new Set([
  'h1', 'h2', 'h3', 'h4', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'code', 'pre', 'mark', 'sup', 'sub', 'small',
  'a', 'blockquote', 'cite', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'caption',
  'figure', 'figcaption', 'img', 'video', 'audio', 'source', 'iframe',
  'div', 'span', 'section', 'aside', 'header', 'footer', 'details', 'summary', 'time', 'dl', 'dt', 'dd', 'label', 'input',
]);

const DATA_ATTRS = ['data-type', 'data-checked', 'data-variant', 'data-columns', 'data-align', 'data-width', 'data-reveal',
  'data-case-slug', 'data-classification', 'data-status', 'data-kind', 'data-footnote', 'data-height', 'data-layout'];

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(['href', 'target', 'rel', 'title']),
  img: new Set(['src', 'alt', 'title', 'width', 'height', 'loading']),
  video: new Set(['src', 'controls', 'preload', 'poster', 'playsinline', 'muted', 'loop']),
  audio: new Set(['src', 'controls', 'preload', 'loop']),
  source: new Set(['src', 'type']),
  iframe: new Set(['src', 'title', 'allow', 'allowfullscreen', 'loading', 'referrerpolicy', 'frameborder']),
  td: new Set(['colspan', 'rowspan']), th: new Set(['colspan', 'rowspan', 'scope']),
  ol: new Set(['start']), time: new Set(['datetime']), input: new Set(['type', 'checked', 'disabled']), details: new Set(['open']),
  '*': new Set(['class', 'id', 'style', 'role', 'aria-label', 'aria-hidden', ...DATA_ATTRS]),
};

const URL_ATTRS = new Set(['href', 'src', 'poster']);
const SAFE_URL = /^(https?:\/\/|\/uploads\/|\/artigo\/|\/mapa\/|#|mailto:)/i;
const IFRAME_HOSTS = new Set(['www.youtube-nocookie.com', 'www.youtube.com']);
const STYLE_RULES: Record<string, RegExp> = {
  width: /^\d{1,3}(\.\d+)?%$/,
  'text-align': /^(left|right|center|justify)$/,
  height: /^\d{1,4}px$/,
};

function isSafeUrl(value: string): boolean {
  return SAFE_URL.test(value.trim()) && !/^\s*(javascript|data|vbscript):/i.test(value);
}

function cleanStyle(value: string): string {
  return value.split(';').map((d) => d.trim()).filter(Boolean).map((d) => {
    const i = d.indexOf(':');
    if (i < 0) return '';
    const prop = d.slice(0, i).trim().toLowerCase();
    const val = d.slice(i + 1).trim();
    return STYLE_RULES[prop]?.test(val) ? `${prop}: ${val}` : '';
  }).filter(Boolean).join('; ');
}

function cleanNode(node: Node, documentRef: Document): Node | null {
  if (node.nodeType === Node.TEXT_NODE) return documentRef.createTextNode(node.textContent || '');
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const element = node as HTMLElement;
  const tag = element.tagName.toLowerCase();
  if (tag === 'script' || tag === 'style' || tag === 'template') return null;

  if (!ALLOWED_TAGS.has(tag)) {
    const fragment = documentRef.createDocumentFragment();
    Array.from(element.childNodes).forEach((child) => { const c = cleanNode(child, documentRef); if (c) fragment.appendChild(c); });
    return fragment;
  }
  if (tag === 'iframe') {
    try { if (!IFRAME_HOSTS.has(new URL(element.getAttribute('src') || '').hostname)) return null; } catch { return null; }
  }
  if (tag === 'input' && element.getAttribute('type') !== 'checkbox') return null;

  const clean = documentRef.createElement(tag);
  const forTag = ALLOWED_ATTRS[tag] || new Set<string>();
  const global = ALLOWED_ATTRS['*'];
  Array.from(element.attributes).forEach((attr) => {
    const name = attr.name.toLowerCase();
    let value = attr.value;
    if (name.startsWith('on')) return;
    if (!forTag.has(name) && !global.has(name)) return;
    if (URL_ATTRS.has(name) && !isSafeUrl(value)) return;
    if (name === 'style') { value = cleanStyle(value); if (!value) return; }
    clean.setAttribute(name, value);
  });

  if (tag === 'a') {
    const href = clean.getAttribute('href') || '';
    if (/^https?:\/\//i.test(href)) { clean.setAttribute('target', '_blank'); clean.setAttribute('rel', 'noopener noreferrer nofollow'); }
    else { clean.removeAttribute('target'); }
  }
  if (tag === 'input') clean.setAttribute('disabled', '');

  Array.from(element.childNodes).forEach((child) => { const c = cleanNode(child, documentRef); if (c) clean.appendChild(c); });
  return clean;
}

export function sanitizeHtml(input: string | null | undefined): string {
  if (!input) return '';
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${input}</div>`, 'text/html');
  const output = document.implementation.createHTMLDocument('sanitized');
  const container = output.createElement('div');
  Array.from(doc.body.firstElementChild?.childNodes || []).forEach((child) => {
    const cleaned = cleanNode(child, output);
    if (cleaned) container.appendChild(cleaned);
  });
  return container.innerHTML.replace(/<p>\s*<\/p>/gi, '').replace(/<div>\s*<\/div>/gi, '').trim();
}

export function htmlToPlainText(input: string | null | undefined): string {
  if (!input) return '';
  const doc = new DOMParser().parseFromString(input, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}
