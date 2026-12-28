import '@fontsource/barlow-semi-condensed/500.css';
import '@fontsource/barlow-semi-condensed/600.css';
import '@fontsource/barlow-semi-condensed/700.css';
import './style.css';
import { home } from './home.js';
import { versions, guides } from './content.js';

const app = document.getElementById('app');
let page = null;
export function go(path) { history.pushState(null, '', path); route(); }

async function route() {
  const [v, kind, id] = location.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  const version = versions.find(x => x.id === v);
  if (version) {
    const { workshop } = await import('./workshop.js');
    if (page?.version !== version) { page?.destroy(); page = workshop(app, version, go); }
    const guide = kind === 'fix' && guides.find(g => g.id === id && g.versions.includes(version.id));
    page.show(guide || null, kind === 'part' ? id : null);
    document.title = `${guide ? guide.title : version.name}, Valpen repair guide`;
  } else {
    page?.destroy(); page = null;
    if (v) history.replaceState(null, '', '/');
    home(app); document.title = 'Valpen repair guide'; scrollTo(0, 0);
  }
}
addEventListener('popstate', route);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="/"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target) return;
  e.preventDefault(); go(a.getAttribute('href'));
});
route();
