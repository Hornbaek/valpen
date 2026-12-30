// Ties parts to the Volvo C3-series parts catalogue after a vehicle is built. Every rule must match, and every fastener count must agree, or the build stops.
// ['part.id', page, number, {note, only}]            '*' is one id step, {a|b} is a choice; number null means listed without a number
// ['part.id/fastener label', page, {bolt,washer,nut,stud}, {n: count for each parent part, len: printed length in mm, only}]
import {catSrc} from './lib.mjs';
export const RULES=[];
export const rules=(...r)=>RULES.push(...r);
const rx=s=>new RegExp('^'+s.replace(/[.+()]/g,'\\$&').replace(/\{([^}]*)\}/g,'(?:$1)').replace(/\*/g,'[^./]+')+'$');
const used=new Set();
export const applyCatalogue=(parts,version)=>{for(const r of RULES){const [pat,page,no,o={}]=r;if(o.only&&!version.startsWith(o.only)||o.not&&version.startsWith(o.not))continue;const re=r.re??=rx(pat);
 if(pat.includes('/')){const groups=new Map();for(const p of parts)if(p.kind==='fastener'&&re.test(p.qtyGroup))(groups.get(p.qtyGroup)||groups.set(p.qtyGroup,[]).get(p.qtyGroup)).push(p);
  for(const [g,list] of groups){used.add(r);const main=list.filter(p=>p.fastener.type!=='washer'),t=main.some(p=>!['nut','stud'].includes(p.fastener.type))?'bolt':main.some(p=>p.fastener.type==='stud')?'stud':'nut',n=main.filter(p=>t==='bolt'?!['nut','stud'].includes(p.fastener.type):p.fastener.type===t).length;
   if(o.n===undefined)throw new Error('Give a count for '+pat);if(n!==o.n)throw new Error(`${version}: ${g} has ${n} fasteners, the catalogue has ${o.n}`);
   for(const p of list){const k=['nut','stud','washer'].includes(p.fastener.type)?p.fastener.type:'bolt',num=no?.[k],len=o.len&&k===t;if(!no||!(k in no))continue;p.partNo=num||undefined;p.basis='derived';
    if(len){p.fastener.modelledLengthMm=o.len;p.fastener.head=p.fastener.head.replace(', size not confirmed',`, ${o.len} mm long, thread not confirmed`)}
    p.source=catSrc([page,num],(o.note?o.note+' ':'')+(len?'The length is printed there. ':'')+'The count follows the catalogue. Size and position are modelled by eye.')}}}
 else for(const p of parts)if(p.kind!=='fastener'&&re.test(p.id)){used.add(r);const old=p.basis==='derived'||p.basis==='sourced'?p.source:'';p.partNo=no||undefined;if(p.basis!=='sourced')p.basis='derived';p.source=catSrc([page,no],(o.note?o.note+' ':'')+(old?old:'Shape, size and position are modelled by eye.'))}}};
export const checkRules=()=>{const dead=RULES.filter(r=>!used.has(r)).map(r=>r[0]);if(dead.length)throw new Error('Catalogue rules that match nothing: '+dead.join(', '))};
