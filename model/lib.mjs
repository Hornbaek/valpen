// Small part-building kit. Units: metres. +X forward, +Y up, +Z the vehicle's right, ground at Y=0.
import * as T from 'three';
import {mergeGeometries, mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
export {T, mergeGeometries};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
const AX={x:V(1,0,0),y:V(0,1,0),z:V(0,0,1)};
export const mat4=(p=[0,0,0],r=[0,0,0])=>new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),V(1,1,1));
export const orient=(g,a)=>{if(a==='x')g.rotateZ(-Math.PI/2);if(a==='z')g.rotateX(Math.PI/2);return g};
export const move=(g,x=0,y=0,z=0)=>g.translate(x,y,z);
export const join=(...g)=>mergeGeometries(g.flat().map(k=>{const q=k.index?k.toNonIndexed():k;for(const n of Object.keys(q.attributes))if(n!=='position'&&n!=='normal')q.deleteAttribute(n);return q}));

/* ---- primitive shapes, centred on the origin ---- */
export const box=(x,y,z)=>new T.BoxGeometry(x,y,z);
export const cyl=(r,l,a='y',s=28)=>orient(new T.CylinderGeometry(r,r,l,s),a);
export const cone=(r1,r2,l,a='y',s=28)=>orient(new T.CylinderGeometry(r1,r2,l,s),a); // r1 at +axis for y and x
export const ball=(r,w=24,h=16)=>new T.SphereGeometry(r,w,h);
const crease=(g,ang=.6)=>{ // smooth normals except over sharp edges
  g=g.index?g.toNonIndexed():g;for(const n of Object.keys(g.attributes))if(n!=='position')g.deleteAttribute(n);
  const p=g.attributes.position,n=p.count/3,fn=[],map=new Map(),k=i=>`${Math.round(p.getX(i)*2e4)},${Math.round(p.getY(i)*2e4)},${Math.round(p.getZ(i)*2e4)}`;
  const a=V(),b=V(),c=V();for(let f=0;f<n;f++){a.fromBufferAttribute(p,f*3);b.fromBufferAttribute(p,f*3+1);c.fromBufferAttribute(p,f*3+2);fn.push(b.sub(a).cross(c.sub(a)).clone());for(let j=0;j<3;j++){const q=k(f*3+j);(map.get(q)||map.set(q,[]).get(q)).push(f)}}
  const u=fn.map(v=>v.clone().normalize()),N=new Float32Array(p.count*3),co=Math.cos(ang),s=V();
  for(let f=0;f<n;f++)for(let j=0;j<3;j++){s.set(0,0,0);for(const h of map.get(k(f*3+j)))if(u[h].dot(u[f])>co)s.add(fn[h]);s.normalize();s.toArray(N,(f*3+j)*3)}
  g.setAttribute('normal',new T.BufferAttribute(N,3));return g};
export {crease};
export const lathe=(pts,a='y',s=36)=>orient(crease(new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(p[0],0),p[1])),s)),a); // pts: [radius, along axis], listed bottom to top on the outside
export const ring=(ro,ri,l,a='y',s=32)=>lathe([[ri,-l/2],[ro,-l/2],[ro,l/2],[ri,l/2],[ri,-l/2]],a,s);
export const torus=(R,r,a='y',s=36,t=10)=>{const g=new T.TorusGeometry(R,r,t,s);if(a==='y')g.rotateX(Math.PI/2);if(a==='x')g.rotateY(Math.PI/2);return g};
export const shape=(pts,holes=[])=>{const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));for(const h of holes)s.holes.push(new T.Path(h.map(p=>new T.Vector2(...p))));return s};
export const ext=(pts,d,holes=[],o={})=>{const g=new T.ExtrudeGeometry(shape(pts,holes),{depth:d,bevelEnabled:!!o.bevel,bevelSize:o.bevel||0,bevelThickness:o.bevel||0,bevelSegments:2,curveSegments:8});g.translate(0,0,-d/2);return crease(g,.5)}; // XY outline, thickness along Z
export const circ=(r,n=24,cx=0,cy=0,a0=0)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(a0+i/n*2*Math.PI),cy+r*Math.sin(a0+i/n*2*Math.PI)]);
export const rrect=(x0,y0,x1,y1,r=.03,n=5)=>{const o=[];for(const [cx,cy,a] of [[x1-r,y1-r,0],[x0+r,y1-r,1],[x0+r,y0+r,2],[x1-r,y0+r,3]])for(let i=0;i<=n;i++){const t=(a+i/n)*Math.PI/2;o.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}return o};
export const inset=(pts,d)=>{const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]),n=pts.length;return pts.map((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1;let nx=-ty/l,ny=tx/l;if((c[0]-p[0])*nx+(c[1]-p[1])*ny<0){nx=-nx;ny=-ny}return[p[0]+nx*d,p[1]+ny*d]})};
export const pipe=(pts,r,o={})=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),!!o.closed,'centripetal'),o.n||Math.max(12,pts.length*7),r,o.s||10,!!o.closed);
export const spring=(r,w,l,turns,a='y')=>{class C extends T.Curve{getPoint(t,v=V()){const q=t*turns*2*Math.PI;return v.set(r*Math.cos(q),(t-.5)*l,r*Math.sin(q))}}return orient(new T.TubeGeometry(new C,Math.ceil(turns*14),w,6),a)};
export const gear=(z,ro,w,bore,a='y',tooth=.12)=>{const p=[],h=ro*Math.min(tooth,4.4/z);for(let i=0;i<z;i++){const t=i/z*2*Math.PI,d=2*Math.PI/z;for(const [f,r] of [[0,ro-h],[.22,ro-h],[.36,ro],[.62,ro],[.78,ro-h]])p.push([r*Math.cos(t+f*d),r*Math.sin(t+f*d)])}const g=ext(p,w,bore?[circ(bore,20)]:[]);if(a==='y')g.rotateX(-Math.PI/2);if(a==='x')g.rotateY(Math.PI/2);return g};
export const bearing=(ro,ri,w,a='z')=>{const d=(ro-ri),m=(ro+ri)/2,n=Math.max(8,Math.round(2*Math.PI*m/(d*.62))),b=[ring(ro,ro-d*.24,w,a,28),ring(ri+d*.24,ri,w,a,28)];for(let i=0;i<n;i++){const t=i/n*2*Math.PI,g=orient(new T.CylinderGeometry(d*.25,d*.25,w*.82,8),a);const c=m*Math.cos(t),s=m*Math.sin(t);a==='z'?g.translate(c,s,0):a==='x'?g.translate(0,c,s):g.translate(c,0,s);b.push(g)}return join(b)};

/* ---- parts register ----
   basis and source are never passed down: an assembly can follow published figures while the parts in it are modelled by eye. */
export const parts=[],ids=new Set();let ctx={m:new T.Matrix4(),id:'',d:{},ex:V(0,0,0)};
export const reset=()=>{parts.length=0;ids.clear();ctx={m:new T.Matrix4(),id:'',d:{},ex:V(0,0,0)}};
export const GROUPS={};
const ensure=f=>{const k=f.lastIndexOf('.');if(k<0)return null;const p=f.slice(0,k);if(!ids.has(p)){const up=ensure(p);if(!GROUPS[p]&&!GROUPS[p.split('.').pop()])throw new Error('Name the group '+p);add({id:p,name:GROUPS[p]||GROUPS[p.split('.').pop()],kind:'assembly',parent:up,system:p.split('.')[0],basis:'approximate'})}return p};
const add=e=>{if(ids.has(e.id))throw new Error('Duplicate id '+e.id);if(e.parent&&!ids.has(e.parent))throw new Error('No parent for '+e.id);ids.add(e.id);parts.push(e)};
const dir=v=>v?V(...v).transformDirection(ctx.m).multiplyScalar(V(...v).length()).toArray().map(x=>+x.toFixed(4)):undefined;
const full=id=>id[0]==='/'?id.slice(1):ctx.id?ctx.id+'.'+id:id;
// an assembly: moves the local frame and nests the ids. o: at, rot, system, basis, source, mat, explode, note
export const asm=(id,name,o,fn)=>{const old=ctx;const m=old.m.clone().multiply(mat4(o.at,o.rot)),d={...old.d};for(const k of['system','basis','source','mat'])if(o[k])d[k]=o[k];
  ctx={m,id:old.id,d,ex:old.ex};if(o.virtual){const own=V(...(o.explode||[0,0,0])),w=own.lengthSq()?own.clone().transformDirection(ctx.m).multiplyScalar(own.length()):own;ctx={m,id:old.id,d,ex:old.ex.clone().add(w)};fn();ctx=old;return}const f=full(id),abs=id[0]==='/',own=V(...(o.explode||[0,0,0]));const w=own.lengthSq()?own.clone().transformDirection(ctx.m).multiplyScalar(own.length()):own;const ex=ctx.ex.clone().add(w),e=(abs?ex:w).toArray().map(x=>+x.toFixed(4));const par=ensure(f);add({id:f,name,kind:'assembly',parent:par,system:d.system,basis:o.basis||'approximate',source:o.source,note:o.note,partNo:o.partNo,explode:e.some(x=>x)?e:undefined});ctx={m,id:f,d,ex};fn();ctx=old};
// cat:['46-323','642372-7'] ties a part to the Volvo C3-series parts catalogue: the part exists, with this number; its shape is still by eye
const CAT='https://www.c303.de/c303-en/parts-lists.htm';
export const catSrc=(c,tail)=>`${c[1]?`Volvo part ${c[1]}, `:''}Volvo C3-series parts catalogue page ${c[0]} (${CAT}). ${tail}`;
// a part; optional nested fn puts fasteners and subparts under it, in the same frame
export const P=(id,name,g,o={},fn)=>{if(o.cat)o={basis:'derived',source:catSrc(o.cat,(o.catNote?o.catNote+' ':'')+'Shape, size and position are modelled by eye.'),...o};const d=ctx.d,f=full(id);const abs=id[0]==='/',e0=V(...(o.ex||[0,0,0])),e1=e0.lengthSq()?e0.clone().transformDirection(ctx.m).multiplyScalar(e0.length()):e0;if(abs)e1.add(ctx.ex);add({id:f,name,kind:'part',parent:abs?ensure(f):ctx.id||null,system:o.system||d.system,mat:o.mat||d.mat||'steel',basis:o.basis||'approximate',source:o.source,note:o.note,partNo:o.cat?.[1],explode:e1.lengthSq()?e1.toArray().map(x=>+x.toFixed(4)):undefined,geom:g,m:ctx.m.clone().multiply(mat4(o.at,o.rot))});if(fn){const old=ctx;ctx={m:old.m,id:f,d:old.d,ex:old.ex};fn();ctx=old}return f};

/* ---- fasteners: shared shapes, one entry each. d and L in millimetres ---- */
const cache=new Map(),memo=(k,f)=>cache.get(k)||cache.set(k,f()).get(k);
const AF={3:5.5,4:7,5:8,6:10,8:13,10:17,11:17,12:19,14:22,16:24,18:27,20:30};
const af=d=>(AF[d]||d*1.6)/1000;
const hex=(w,h)=>{const g=ext(circ(w/2/Math.cos(Math.PI/6),6),h);g.rotateX(-Math.PI/2);return g};
const thread=(r,l,y0)=>{const n=Math.min(5,Math.max(2,Math.round(l/.003))),p=[];for(let i=0;i<=n*2;i++)p.push([i%2?r:r*.86,y0-l+i*l/(n*2)]);return p}; // stylised grooves
const G={
 bolt:(d,L)=>memo(`b${d}/${L}`,()=>{const r=d/2000,l=L/1000,h=.65*d/1000,t=Math.min(l*.95,Math.max(l*.45,2*d/1000)),k=hex(af(d),h);k.translate(0,h/2,0);return join(k,lathe([[0,-l],...thread(r,t,-l+t),[r,-l+t],[r,0]],'y',8))}),
 cap:(d,L)=>memo(`c${d}/${L}`,()=>{const r=d/2000,l=L/1000,h=d/1000;return join(lathe([[r*1.5,0],[r*1.5,h],[r*.8,h],[r*.8,h*.45],[0,h*.45]],'y',14),lathe([[0,-l],...thread(r,l*.6,-l*.4),[r,0]],'y',10))}),
 screw:(d,L)=>memo(`s${d}/${L}`,()=>{const r=d/2000,l=L/1000,h=.6*d/1000;return join(lathe([[r*1.9,0],[r*1.75,h*.6],[r*1.0,h],[r*.35,h],[r*.35,h*.4],[0,h*.4]],'y',12),lathe([[0,-l],...thread(r,l*.9,-l*.1),[r,0]],'y',8))}),
 stud:(d,L)=>memo(`t${d}/${L}`,()=>{const r=d/2000,l=L/1000;return lathe([[0,-l/2],...thread(r,l*.3,-l*.2),[r,-l*.2],[r,l*.2],...thread(r,l*.3,l*.5),[0,l/2]],'y',10)}),
 nut:d=>memo(`n${d}`,()=>{const g=ext(circ(af(d)/2/Math.cos(Math.PI/6),6),.8*d/1000,[circ(d/2000,10)]);g.rotateX(-Math.PI/2);return g}),
 wash:d=>memo(`w${d}`,()=>ring(d*1.05/1000,d*.54/1000,Math.max(.8,d*.16)/1000,'y',16)),
 rivet:d=>memo(`r${d}`,()=>lathe([[d*.95/1000,0],[d*.8/1000,d*.35/1000],[0,d*.55/1000]],'y',8))};
let count=new Map();export const resetCounts=()=>{count=new Map()};
const num=k=>{const f=full(k),n=(count.get(f)||0)+1;count.set(f,n);return k+'.'+String(n).padStart(2,'0')};
// place(label, d, L, seat point, direction the head points to, {type, washer, nut: grip in metres})
export const F=(label,d,L,p,n,o={})=>{const N=V(...n).normalize(),q=new T.Quaternion().setFromUnitVectors(AX.y,N),t=o.type||'bolt',D=d/1000,wt=o.washer===false||t==='screw'||t==='stud'||t==='rivet'?0:Math.max(.8,d*.16)/1000;
 const main=t==='nut'?'nut':t==='stud'?'stud':t==='rivet'?'rivet':'bolt',put=(kind,nm,g,off,ex,len)=>{const cn=o.cat&&(typeof o.cat[1]==='string'?(kind===main?o.cat[1]:undefined):o.cat[1]?.[kind]),c=V(...p).addScaledVector(N,off),m=new T.Matrix4().compose(c,q,V(1,1,1));add({id:full(num(kind)),name:nm,kind:'fastener',parent:ctx.id,system:ctx.d.system,mat:o.mat||'zinc',basis:o.cat?'derived':'approximate',partNo:cn,source:o.cat?catSrc([o.cat[0],cn],(o.size&&kind===main?'The thread size is printed there. ':o.len&&kind===main?'The length is printed there. ':'')+'The count follows the catalogue. '+(o.size&&kind===main?'Length and position are':'Size and position are')+' modelled by eye.'):o.source||'Fastener position, size and count are modelled by eye. Match the size to the bolt you remove or to the Volvo parts catalogue.',qtyGroup:ctx.id+'/'+label,explode:dir(N.clone().multiplyScalar(ex).toArray()),geom:g,m:ctx.m.clone().multiply(m),fastener:{type:kind==='bolt'?t:kind,head:({bolt:{bolt:'hex head',cap:'socket head',screw:'slotted head'}[t],nut:'hex nut',stud:'stud',rivet:'rivet',washer:'washer'}[kind]||kind)+(o.size&&kind===main?', '+o.size:o.len&&kind===main?`, ${o.len} mm long, thread not confirmed`:', size not confirmed'),modelledDiameterMm:d,modelledLengthMm:len,verified:!!(o.size&&kind===main)}})};
 if(o.qtySource){const k=o.qtySource;o={...o,source:k+' Size and position are modelled by eye.'}}
 const e=o.ex||Math.max(.09,L/1000*1.6);
 if(t==='nut'){if(wt)put('washer',`Washer, ${label}`,G.wash(d),wt/2,e*.8);put('nut',`Nut, ${label}`,G.nut(d),wt+.4*D,e);return}
 if(t==='rivet'){put('rivet',`Rivet, ${label}`,G.rivet(d),0,e);return}
 put(t==='stud'?'stud':'bolt',`${t==='stud'?'Stud':t==='screw'?'Screw':'Bolt'}, ${label}`,G[t](d,L),t==='stud'?0:wt,e,L);
 if(wt)put('washer',`Washer, ${label}`,G.wash(d),wt/2,e*.75);
 if(o.nut!==undefined){if(o.nutWasher!==false)put('washer',`Washer under nut, ${label}`,G.wash(d),-o.nut-Math.max(.8,d*.16)/2000,-e*.75);put('nut',`Nut, ${label}`,G.nut(d),-o.nut-Math.max(.8,d*.16)/1000-.4*D,-e)}};
// circle of fasteners round axis a through c, heads pointing s along the axis
export const FC=(label,n,R,d,L,c,a,s=1,o={})=>{for(let i=0;i<n;i++){const t=(o.a0||0)+i/n*2*Math.PI,u=R*Math.cos(t),w=R*Math.sin(t),q=a==='x'?[c[0],c[1]+u,c[2]+w]:a==='y'?[c[0]+u,c[1],c[2]+w]:[c[0]+u,c[1]+w,c[2]];F(label,d,L,q,a==='x'?[s,0,0]:a==='y'?[0,s,0]:[0,0,s],o)}};
export const FL=(label,pts,d,L,n,o={})=>pts.forEach(p=>F(label,d,L,p,n,o));
export const row=(a,b,n)=>Array.from({length:n},(_,i)=>a.map((v,k)=>v+(b[k]-v)*(n<2?.5:i/(n-1))));

Object.assign(GROUPS,{'suspension.bogie':'Rear bogie',actuator:'Vacuum actuators',propshaft:'Propeller shafts',carburettor:'Carburettors',axle:'Axles',wheels:'Wheels',brakes:'Brakes',steering:'Steering',suspension:'Suspension',engine:'Engine',body:'Body',frame:'Frame',electrical:'Electrical system',fuel:'Fuel system',cooling:'Cooling system',vacuum:'Vacuum system',exhaust:'Exhaust',hub:'Wheel hubs',portal:'Portal gears',swivel:'Steering swivels',cvjoint:'CV joints',cvboot:'CV boots',housing:'Axle housing','brakes.shoes':'Brake shoes','brakes.wheelcylinder':'Wheel cylinders','brakes.lines':'Brake lines','brakes.hoses':'Flexible brake hoses',interior:'Interior',doors:'Doors'});
for(const e of['front','rear','rear_1','rear_2'])for(const g of['suspension'])GROUPS[g+'.'+e]=e.replace('_',' ').replace(/^./,c=>c.toUpperCase())+' suspension';
for(const e of['front','rear','rear_1','rear_2'])for(const s of['left','right'])GROUPS[e+'_'+s]=`${e} ${s}`.replace('_',' ').replace(/^./,c=>c.toUpperCase());
