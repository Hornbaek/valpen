import fs from 'fs';import path from 'path';import zlib from 'zlib';import {createHash} from 'crypto';import {pathToFileURL} from 'url';
import {parts,reset,resetCounts,crease} from './lib.mjs';import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {applyCatalogue,checkRules} from './catalogue.mjs';import './catalogue-rules.mjs';
import {MATS} from './materials.mjs';import {versions} from './vehicle.mjs';
const out=process.argv[2]||new URL('../public/models',import.meta.url).pathname,only=process.argv[3];
for(const [id,v] of Object.entries(versions)){if(only&&only!==id)continue;reset();resetCounts();v.build();applyCatalogue(parts,id);
 const chunks=[];let off=0;const views=[],acc=[],meshes=[],nodes=[],seen=new Map(),mn=Object.keys(MATS);let tri=0;
 const push=(b,target)=>{const pad=(4-off%4)%4;if(pad){chunks.push(Buffer.alloc(pad));off+=pad}const buf=Buffer.from(b.buffer,b.byteOffset,b.byteLength);views.push({buffer:0,byteOffset:off,byteLength:buf.length,target});chunks.push(buf);off+=buf.length;return views.length-1};
 const gc=new Map();
 const geom=(g,mat)=>{let G=gc.get(g);if(!G){let q=g.index?g.toNonIndexed():g.clone();for(const n of Object.keys(q.attributes))if(n!=='position'&&n!=='normal')q.deleteAttribute(n);
   if([...q.attributes.position.array].some(x=>!Number.isFinite(x)))throw new Error('NaN in '+mat);
   q=mergeVertices(q,2e-5);q.computeBoundingBox();const N=q.attributes.position.count,P=q.attributes.position.array.map(x=>Math.round(x*1e5)/1e5),I=N<65536?Uint16Array.from(q.index.array):Uint32Array.from(q.index.array),n=q.attributes.normal.array;
   const h=createHash('md5').update(Buffer.from(Float32Array.from(P).buffer)).update(Buffer.from(I.buffer)).digest('hex');G=seen.get(h);
   if(!G){const b=q.boundingBox,mi=b.min.toArray().map(x=>Math.round(x*1e5)/1e5),ma=b.max.toArray().map(x=>Math.round(x*1e5)/1e5);
    acc.push({bufferView:push(Float32Array.from(P),34962),componentType:5126,count:N,type:'VEC3',min:mi.map(Math.fround),max:ma.map(Math.fround)});acc.push({bufferView:push(Float32Array.from(n,x=>Math.round(x*500)/500),34962),componentType:5126,count:N,type:'VEC3'});acc.push({bufferView:push(I,34963),componentType:N<65536?5123:5125,count:I.length,type:'SCALAR'});
    G={a:acc.length-3,t:I.length/3,m:new Map()};seen.set(h,G)}gc.set(g,G)}
  if(!G.m.has(mat)){const k=mn.indexOf(mat);if(k<0)throw new Error('No material '+mat);meshes.push({primitives:[{attributes:{POSITION:G.a,NORMAL:G.a+1},indices:G.a+2,material:k}]});G.m.set(mat,meshes.length-1)}tri+=G.t;return G.m.get(mat)};
 const man=[];for(const p of parts){if(p.geom)nodes.push({name:p.id,mesh:geom(p.geom,p.mat),matrix:p.m.elements.map(x=>+x.toFixed(6)),extras:{id:p.id}});
  const {geom:_g,m,...e}=p;if(p.geom){p.geom.computeBoundingBox();const b=p.geom.boundingBox.clone().applyMatrix4(m);e.box=[...b.min.toArray(),...b.max.toArray()].map(x=>+x.toFixed(3))}man.push(e)}
 const src=[],si=s=>{let i=src.indexOf(s);if(i<0){src.push(s);i=src.length-1}return i};
 const json={version:id,name:v.name,units:'m',axes:'+X forward, +Y up, +Z right, ground Y=0',explodeNote:'explode is this entry\'s own offset; add the offsets of its parents',basisMeaning:{sourced:'Main dimension or count comes from the named source',derived:'Follows from a sourced figure or is listed in the Volvo parts catalogue; shape is modelled by eye',approximate:'Modelled by eye. Do not take measurements from it'},counts:{parts:man.filter(p=>p.kind==='part').length,fasteners:man.filter(p=>p.kind==='fastener').length,assemblies:man.filter(p=>p.kind==='assembly').length},facts:v.facts,parts:man};
 const gl={asset:{version:'2.0',generator:'valpen model generator'},scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes,accessors:acc,bufferViews:views,buffers:[{byteLength:off+(4-off%4)%4}],materials:mn.map(k=>{const M=MATS[k],c=M.c.map?M.c:[1,3,5].map(i=>{const x=parseInt(M.c.slice(i,i+2),16)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return{name:k,doubleSided:!!M.two,...(M.o?{alphaMode:'BLEND'}:{}),pbrMetallicRoughness:{baseColorFactor:[...c,M.o||1].map(x=>+x.toFixed(4)),metallicFactor:M.m||0,roughnessFactor:M.r}}})};
 let J=Buffer.from(JSON.stringify(gl));J=Buffer.concat([J,Buffer.alloc((4-J.length%4)%4,32)]);let B=Buffer.concat(chunks);B=Buffer.concat([B,Buffer.alloc((4-B.length%4)%4)]);
 const H=Buffer.alloc(20);H.writeUInt32LE(0x46546C67,0);H.writeUInt32LE(2,4);H.writeUInt32LE(28+J.length+B.length,8);H.writeUInt32LE(J.length,12);H.writeUInt32LE(0x4E4F534A,16);const h2=Buffer.alloc(8);h2.writeUInt32LE(B.length,0);h2.writeUInt32LE(0x004E4942,4);
 const glb=Buffer.concat([H,J,h2,B]),d=path.join(out,id);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'model.glb'),glb);const js=JSON.stringify(json);fs.writeFileSync(path.join(d,'parts.json'),js);
 const mm=[[9,9,9],[-9,-9,-9]];man.forEach(p=>{if(p.box)for(let i=0;i<3;i++){mm[0][i]=Math.min(mm[0][i],p.box[i]);mm[1][i]=Math.max(mm[1][i],p.box[i+3])}});
 console.log(id,json.counts,'tris',Math.round(tri),'unique',seen.size,'glb MB',(glb.length/1e6).toFixed(2),'gz',(zlib.gzipSync(glb).length/1e6).toFixed(2),'json MB',(js.length/1e6).toFixed(2),'bounds',JSON.stringify(mm));
}
if(!only)checkRules();
