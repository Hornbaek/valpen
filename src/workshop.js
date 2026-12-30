import { h, safeUrl } from './dom.js';
import { drawing } from './home.js';
import { guidesFor, matches, systemName, STATUS, BASIS, LEVEL, REPO } from './content.js';

export function workshop(app, version, go) {
  const fixes = guidesFor(version.id);
  let viewer = null, parts = [], guide = null, step = -1, part = null, tab = 'fixes', apart = 0, query = '', dead = false;
  const stage = h('div.stage'), panel = h('div.panel'), note = h('div.note', { role: 'status' });
  const tools = h('div.tools', { hidden: true },
    h('button', { onclick: () => { part = null; sync(); viewer.focus(); } }, 'Whole vehicle'),
    h('label', 'Take apart ', h('input', { type: 'range', min: 0, max: 100, value: 0, id: 'apart', oninput: e => { apart = e.target.value / 100; sync(); } })));
  stage.append(note, tools);
  app.className = 'workshop';
  app.replaceChildren(h('header', h('a', { href: '/' }, 'All vehicles'), h('h1', version.name, ' ', h('span', version.army))), stage, panel);

  if (version.model) {
    const bar = h('b'); note.replaceChildren('Loading the 3D model', h('i', bar));
    import('./viewer/viewer.js').then(m => m.createViewer(stage, `/models/${version.id}`, {
      onProgress: (n, t) => { if (t) bar.style.width = `${Math.min(100, n / t * 100)}%`; },
      onPick: id => { if (id) pick(id); else if (part) { part = null; draw(); sync(); } },
    })).then(v => {
      if (dead) return v.destroy();
      viewer = v; parts = [...v.model.parts.values()].filter(p => p.kind !== 'assembly'); note.remove(); tools.hidden = false; draw(); sync(true);
    }).catch(e => { console.error(e); note.textContent = 'The 3D model did not load. Reload the page to try again. The guides still work.'; });
  } else { stage.append(drawing(version.id)); note.textContent = `The 3D model of the ${version.name} is being built. You can already read the guides.`; }

  const pick = id => { part = id; if (!guide) tab = 'parts'; draw(); sync(true); };
  const near = id => id.split('.').slice(0, 2).join('.'); // neighbours that stay solid while the rest fades
  function sync(move) {
    if (!viewer) return;
    if (guide) {
      const s = guide.steps[step], p = s?.parts ?? {}, before = guide.steps.slice(0, Math.max(0, step)).flatMap(x => x.parts?.remove ?? []);
      const focus = part ? [part] : s ? [...(p.focus ?? []), ...(p.remove ?? [])] : [];
      viewer.setState({ highlight: focus, remove: [...before, ...(p.remove ?? []), ...(p.open ?? [])], hide: before.filter(b => !focus.includes(b)), isolate: focus.map(near), explode: apart });
      if (move) viewer.focus(focus);
    } else {
      viewer.setState({ highlight: part ? [part] : [], isolate: part ? [near(part)] : [], explode: apart });
      if (move && part) viewer.focus([part]);
    }
  }
  const setStep = i => { step = i; part = null; draw(); sync(true); panel.scrollTop = 0; panel.querySelector('h2')?.focus(); };

  const partCard = () => {
    const p = viewer?.model.parts.get(part), b = BASIS[p?.basis] ?? BASIS.approximate, f = p?.fastener;
    const used = fixes.filter(g => g.steps.some(s => Object.values(s.parts ?? {}).flat().some(sel => matches(part, sel))));
    return h('section.part', h('h3', p?.name ?? part), h('p', h('strong', b[0]), '. ', b[1], p?.source && ` Source: ${typeof p.source === 'string' ? p.source : p.source.title ?? ''}`),
      p?.partNo && h('p', `Volvo part number ${p.partNo}`),
      p?.note && h('p', p.note),
      f && h('p', 'Fastener: ', typeof f === 'string' ? f : [f.thread, f.length && `${f.length} long`, f.head].filter(Boolean).join(', ')),
      used.length && !guide && h('p', 'Fixes that involve this part: ', used.map((g, i) => [i ? ', ' : '', h('a', { href: `/${version.id}/fix/${g.id}` }, g.title)])),
      h('p.id', part), h('button', { onclick: () => { part = null; draw(); sync(); } }, 'Close'));
  };
  const cite = ids => ids?.length && h('p.cite', 'Source: ', ids.map((id, i) => { const s = guide.sources.find(x => x.id === id), u = safeUrl(s?.url); return [i ? '; ' : '', u ? h('a', { href: u, target: '_blank', rel: 'noopener' }, s.title) : s?.title ?? id]; }));

  const fixList = () => {
    const q = query.toLowerCase(), hit = fixes.filter(g => !q || [g.title, g.summary, g.system, ...g.symptoms].join(' ').toLowerCase().includes(q));
    const systems = [...new Set(hit.map(g => g.system))].sort();
    if (!fixes.length) return h('p.empty', `No fixes for the ${version.name} yet. `, h('a', { href: `${REPO}/issues/new/choose` }, 'Tell us about a problem you have solved.'));
    if (!hit.length) return h('p.empty', 'Nothing matches. Try the symptom in other words, or ', h('a', { href: `${REPO}/issues/new/choose` }, 'ask the community'), '.');
    return systems.map(s => [h('h3', systemName(s)), h('ul.fixes', hit.filter(g => g.system === s).map(g => h('li', h('a', { href: `/${version.id}/fix/${g.id}` }, h('strong', g.title), h('span', g.symptoms[0]), h('small', `${LEVEL[g.difficulty]}, ${g.steps.length} steps. ${STATUS[g.status][0]}.`)))))]);
  };
  const partList = () => {
    if (!viewer) return h('p.empty', 'The parts list appears when the 3D model is ready.');
    const q = query.toLowerCase(), hit = parts.filter(p => !q || `${p.name} ${p.id} ${p.partNo ?? ''}`.toLowerCase().includes(q)), by = Map.groupBy(hit, p => p.system ?? 'other');
    if (!hit.length) return h('p.empty', 'No part with that name.');
    return [...by].sort((a, b) => a[0].localeCompare(b[0])).map(([s, l]) => {
      const d = h('details', { open: !!q || l.some(p => p.id === part) }, h('summary', systemName(s), h('small', ` ${l.length} parts`)));
      const fill = () => { if (d.open && d.children.length === 1) d.append(h('ul.parts', l.slice(0, 400).map(p => h('li', h('button', { onclick: () => pick(p.id), 'aria-current': p.id === part }, p.name ?? p.id)))), l.length > 400 ? h('p', 'Search to find the rest.') : ''); };
      d.addEventListener('toggle', fill); fill(); return d;
    });
  };

  function draw() {
    if (guide) return drawGuide();
    const list = h('div.list'), fill = () => list.replaceChildren(...[tab === 'fixes' ? fixList() : partList()].flat(3).filter(Boolean));
    const t = (id, n) => h('button', { 'aria-pressed': String(tab === id), onclick: () => { tab = id; query = ''; draw(); } }, n);
    panel.replaceChildren(...[h('div.tabs', t('fixes', `Fixes (${fixes.length})`), t('parts', viewer ? `Parts (${parts.length})` : 'Parts')),
      part && partCard(),
      h('input', { type: 'search', id: 'search', 'aria-label': tab === 'fixes' ? 'Search fixes by symptom' : 'Search parts', placeholder: tab === 'fixes' ? 'What is wrong with it?' : 'Part name or Volvo number', oninput: e => { query = e.target.value; fill(); } }), list].filter(Boolean));
    fill();
  }

  function drawGuide() {
    const n = guide.steps.length, s = guide.steps[step], st = STATUS[guide.status];
    const nav = h('nav', step >= 0 && h('button', { onclick: () => setStep(step - 1) }, 'Back'),
      step < n - 1 ? h('button.main', { onclick: () => setStep(step + 1) }, step < 0 ? 'Start' : 'Next step') : h('button.main', { onclick: () => go(`/${version.id}`) }, 'Finish'));
    const dots = h('ol.steps', guide.steps.map((x, i) => h('li', h('button', { 'aria-current': i === step ? 'step' : null, onclick: () => setStep(i) }, `${i + 1}. ${x.title}`))));
    panel.replaceChildren(...[h('a.up', { href: `/${version.id}` }, `All ${version.name} fixes`),
      part && partCard(),
      s ? h('article', h('p.count', `${guide.title}: step ${step + 1} of ${n}`), h('h2', { tabindex: -1 }, s.title), s.warning && h('p.warn', s.warning), s.text.split('\n').filter(Boolean).map(t => h('p', t)),
        s.specs?.length && h('dl', s.specs.map(x => [h('dt', x.label), h('dd', x.value, cite([x.source]))])), cite(s.sources))
        : h('article', h('h2', { tabindex: -1 }, guide.title), h('p', guide.summary), guide.safety && h('p.warn', guide.safety),
          h('h3', 'What you notice'), h('ul', guide.symptoms.map(x => h('li', x))),
          h('p', `${LEVEL[guide.difficulty]}. `, h('strong', st[0]), `. ${st[1]}`),
          guide.tools?.length && [h('h3', 'Tools'), h('ul', guide.tools.map(x => h('li', x)))],
          guide.supplies?.length && [h('h3', 'Parts and supplies'), h('ul', guide.supplies.map(x => h('li', x.name, x.partNumber && `, part number ${x.partNumber}`)))]),
      nav, dots,
      h('section.sources', h('h3', 'Where this comes from'), h('ul', guide.sources.map(x => { const u = safeUrl(x.url); return h('li', u ? h('a', { href: u, target: '_blank', rel: 'noopener' }, x.title) : x.title, [x.author, x.date, x.reference].filter(Boolean).map(t => `, ${t}`), x.supports && `. ${x.supports}`); })),
        h('p', h('a', { href: `${REPO}/edit/main/content/guides/${guide.id}.json` }, 'Correct this guide'), ' or ', h('a', { href: `${REPO}/issues/new/choose` }, 'tell us how it went'), '.'))].filter(Boolean));
  }

  return {
    version,
    show(g, id) { guide = g; step = -1; part = id; apart = 0; const r = tools.querySelector('input'); r.value = 0; draw(); sync(true); if (!g && !id) viewer?.focus(); panel.scrollTop = 0; },
    destroy() { dead = true; viewer?.destroy(); },
  };
}
