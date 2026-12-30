import versions from '../content/versions.json';
const files = import.meta.glob('../content/guides/*.json', { eager: true, import: 'default' });
export const REPO = 'https://github.com/Hornbaek/valpen';
export { versions };
export const guides = Object.values(files).sort((a, b) => a.title.localeCompare(b.title));
export const guidesFor = v => guides.filter(g => g.versions.includes(v));
export const matches = (id, sel) => id === sel || id.startsWith(sel + '.');
export const systemName = s => { const t = s.replaceAll('.', ' ').replaceAll('-', ' '); return t[0].toUpperCase() + t.slice(1); };
export const STATUS = {
  draft: ['Draft', 'Not checked yet. Compare with the sources before you start.'],
  sourced: ['Backed by sources', 'Every step has a source. Nobody has confirmed this write-up on a vehicle yet.'],
  verified: ['Done on a real vehicle', 'Someone followed this write-up and confirmed that it works.'],
};
export const BASIS = {
  sourced: ['From documentation', 'Shape and size follow a documented source.'],
  derived: ['Partly documented', 'A source confirms the part or one of its figures. The shape is drawn by eye, so do not measure from it.'],
  approximate: ['Approximate', 'Drawn to show where the part sits. Do not measure or order from it.'],
};
export const LEVEL = ['', 'Easy', 'Basic tools and care', 'Some experience', 'Experienced', 'Workshop job'];
