// h('button.primary', {onclick}, 'text', child) creates elements; text always goes in as text, never as markup.
export function h(sel, ...rest) {
  const [tag, ...cls] = sel.split('.');
  const el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  let kids = rest;
  if (rest[0] && typeof rest[0] === 'object' && !(rest[0] instanceof Node) && !Array.isArray(rest[0])) {
    for (const [k, v] of Object.entries(rest[0])) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids = rest.slice(1);
  }
  el.append(...kids.flat(Infinity).filter(k => k != null && k !== false && k !== 0));
  return el;
}
export const safeUrl = u => /^https?:\/\//.test(u ?? '') ? u : null;
