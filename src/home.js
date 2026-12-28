import { h, safeUrl } from './dom.js';
import { versions, guidesFor, REPO } from './content.js';

// Side views on one scale (1 unit = 1 cm, nose to the right). Outlines are sketches, only the overall size is to scale.
const wheel = x => `<g transform="translate(${x} -44)"><circle r="44" class="tyre"/><circle r="22" class="rim"/><circle r="9" class="hub"/></g>`;
const cab = L => `<path class="body" d="M0-62V-203q0-14 14-14H${L - 62}q12 0 17 10l27 62q4 8 4 16v67z"/><path class="glass" d="M${L - 98}-142v-56h34q7 0 10 7l20 49z"/><path class="line" d="M${L - 104}-64v-142"/>`;
const ART = {
  l3314: [410, `<path class="body" d="M0-58v-80h262v-62h72q10 0 14 9l22 56q36 2 40 14v63z"/><path class="canvas" d="M2-138v-58q2-12 14-12h246v70z"/><path class="glass" d="M282-140v-48h46l19 48z"/><path class="line" d="M262-138v78M274-60v-76"/>${wheel(88)}${wheel(298)}`],
  'c303-tgb11': [435, `${cab(435)}<path class="glass" d="M212-142v-56h98v56zM40-142v-56h150v56z"/><path class="line" d="M202-206v142"/>${wheel(102)}${wheel(332)}`],
  'c304-tgb13': [535, `${cab(535)}<path class="glass" d="M312-142v-56h98v56zM40-142v-56h110v56zM170-142v-56h122v56z"/><path class="line" d="M302-206v142"/>${wheel(100)}${wheel(200)}${wheel(430)}`],
  'c306-tgb20': [605, `<path class="canvas" d="M0-128v-134q0-18 18-18h380v152z"/><path class="body" d="M0-66v-64h425v-87h132q12 0 17 10l27 62q4 8 4 16v63z"/><path class="glass" d="M528-142v-56h34q7 0 10 7l14 49zM440-142v-56h74v56z"/><path class="line" d="M80-278v150M160-278v150M240-278v150M320-278v150M428-206v130"/>${wheel(112)}${wheel(212)}${wheel(484)}`],
};
export const drawing = id => {
  const [w, body] = ART[id], el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('viewBox', `-6 -290 ${w + 12} 292`); el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--w', w + 12); el.innerHTML = body; return el;
};

export function home(app) {
  app.className = 'home';
  app.replaceChildren(
    h('header', h('h1', 'Which one is yours?'),
      h('p', 'Pick your vehicle to open it in 3D. Then follow fixes that other owners worked out, step by step on the model, with links to where each one came from.')),
    h('main', h('ul.fleet', versions.map(v => {
      const n = guidesFor(v.id).length;
      return h('li', h('a', { href: `/${v.id}` }, drawing(v.id),
        h('div', h('h2', v.name, ' ', h('span', v.nickname ? `${v.nickname}, ${v.army}` : v.army)),
          h('p', v.facts), v.size && h('p', v.size),
          h('p.state', [v.model ? '3D model' : '3D model is being built', n === 1 ? '1 fix' : n ? `${n} fixes` : 'no fixes yet'].join(', ')))));
    }))),
    h('section.help', h('h2', 'Fixed something? Share it'),
      h('p', 'This site is free and open source. The fixes come from owners, clubs and workshop manuals. Tell us about a problem and what solved it, or correct a guide that is wrong.'),
      h('p', h('a.btn', { href: `${REPO}/issues/new/choose` }, 'Report a problem or a fix'), h('a', { href: REPO }, 'See the code and data on GitHub'))),
    h('footer', h('p', 'Made by enthusiasts, not by Volvo. You are responsible for your own work: check safety-critical jobs such as brakes, steering and wheels against a workshop manual.'),
      h('p', 'Vehicle facts: ', [...new Set(versions.map(v => v.source))].map((s, i) => [i ? ', ' : '', h('a', { href: safeUrl(s) }, new URL(s).hostname.replace('en.', '') + (s.includes('wikipedia') ? `, ${s.split('/').pop().replaceAll('_', ' ')}` : ''))]), '.')));
}
