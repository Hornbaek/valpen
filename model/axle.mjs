import {asm,P,F,FC,FL,box,cyl,cone,ball,lathe,ring,torus,ext,circ,rrect,pipe,spring,gear,bearing,join,move,row,T} from './lib.mjs';
import {S} from './sources.mjs';
const PI=Math.PI,HY=.445,AY=.575,OFF=AY-HY; // hub height, axle centre height
const TRK='Track 1540 mm and tyre size 280/85R16 from '+S.sheet;

/* wheel: local frame at the hub centre, +Z outward */
export const wheel=(id='wheel',o={})=>asm(id,o.name||'Wheel',{system:'wheels',at:o.at,rot:o.rot,explode:o.ex||[0,0,.62]},()=>{
  const R=.441,w=.14;
  P('tyre','Tyre 280/85R16',join(lathe([[.206,-.095],[.235,-.112],[.30,-.136],[.36,-.14],[.405,-.128],[.424,-.108],[.427,0],[.424,.108],[.405,.128],[.36,.14],[.30,.136],[.235,.112],[.206,.095],[.206,.075],[.25,.09],[.40,.10],[.40,-.10],[.25,-.09],[.206,-.075],[.206,-.095]],'z',72),
    ...Array.from({length:34},(_,i)=>[1,-1].map(s=>{const g=box(.034,.022,.105);g.rotateY(s*.42);g.translate(0,R-.0125,s*.062);g.rotateZ((i+(s>0?0:.5))/34*2*PI);return g})).flat()),{mat:'tyre',basis:'sourced',source:TRK,note:'Tread pattern is illustrative.',ex:[0,0,.12]});
  P('tube','Inner tube',torus(.315,.066,'z',48,12),{mat:'rubber',ex:[0,0,.3]});
  P('valve','Tyre valve',pipe([[.19,0,.02],[.178,0,.05],[.165,0,.085]],.004),{mat:'brass',ex:[0,0,.05]});
  P('rim','Wheel rim 16 inch',join(lathe([[.203,-.105],[.223,-.105],[.223,-.098],[.206,-.094],[.200,-.06],[.176,-.035],[.176,.035],[.200,.06],[.206,.094],[.223,.098],[.223,.105],[.203,.105],[.196,.062],[.171,.037],[.171,-.037],[.196,-.062],[.203,-.105]],'z',56),
    (()=>{const g=ext(circ(.173,48),.007,[circ(.062,28),...Array.from({length:5},(_,i)=>circ(.0105,12,.1025*Math.cos(i*.4*PI),.1025*Math.sin(i*.4*PI))),...Array.from({length:10},(_,i)=>circ(.0135,14,.142*Math.cos((i+.5)*.2*PI),.142*Math.sin((i+.5)*.2*PI)))]);return move(g,0,0,.012)})()),{mat:'rim',basis:'derived',source:'16 inch diameter from the tyre size. Disc, stud count and pitch circle are modelled by eye.'});
  if(!o.spare)for(let i=0;i<5;i++)F('wheel to hub',16,30,[.1025*Math.cos(i*.4*PI),.1025*Math.sin(i*.4*PI),.0155],[0,0,1],{type:'nut',washer:false,ex:.18});
});

/* drum brake: local frame at the hub centre, +Z outward; the drum opens inward */
const brake=key=>{
  P('backplate','Brake back plate',(()=>{const g=ext(circ(.166,48),.004,[circ(.052,28),circ(.012,12,.0,.118),circ(.012,12,0,-.118)]);return join(move(g,0,0,-.075),lathe([[.166,-.077],[.169,-.077],[.169,-.062],[.166,-.062],[.166,-.077]],'z',48))})(),{mat:'under'},()=>
    FC('brake back plate',6,.066,10,28,[0,0,-.0775],'z',-1,{a0:.3}));
  for(const [k,s] of[['upper',1],['lower',-1]]){
    asm('/brakes.wheelcylinder.'+key+'.'+k,`Wheel cylinder, ${key.replace('_',' ')}, ${k}`,{basis:'derived',source:'Two cylinders per wheel from '+S.sheet+' Shape is modelled by eye.',explode:[0,s*.13,-.02]},()=>{
      P('body','Wheel cylinder body',join(move(ring(.0165,.0112,.052,'x',24),0,s*.118,-.052),move(box(.03,.026,.014),0,s*.118,-.068)),{mat:'cast'},()=>FL('wheel cylinder',[[-.022,s*.118,-.077],[.022,s*.118,-.077]],6,16,[0,0,-1]));
      for(const [n,d] of[['front',1],['rear',-1]]){P('piston_'+n,`Piston, ${n}`,move(join(cyl(.0109,.016,'x',20),move(box(.012,.007,.005),d*.013,0,0)),d*.021,s*.118,-.052),{mat:'alloy',ex:[d*.06,0,0]});
        P('cup_'+n,`Piston cup seal, ${n}`,move(ring(.0111,.004,.005,'x',20),d*.0095,s*.118,-.052),{mat:'rubber',ex:[d*.035,0,0]});
        P('boot_'+n,`Dust boot, ${n}`,move(lathe([[.007,-.004],[.0175,-.006],[.0185,.001],[.012,.005],[.007,.005],[.007,-.004]],'x',20),d*.0285,s*.118,-.052),{mat:'rubber',ex:[d*.085,0,0]})}
      P('spring','Piston spring',move(spring(.007,.0008,.013,4,'x'),0,s*.118,-.052),{mat:'spring',ex:[0,s*.03,0]});
      P('bleeder','Bleed screw',move(join(cyl(.0035,.022,'z',10),move(cyl(.005,.007,'z',6),0,0,-.007)),.008,s*.129,-.084),{mat:'brass',ex:[0,0,-.06]})});
  }
  for(const [k,s] of[['front',1],['rear',-1]]){const arc=(r0,r1,a)=>{const p=[];for(let i=0;i<=16;i++){const t=-a+2*a*i/16;p.push([s*r1*Math.cos(t),r1*Math.sin(t)])}for(let i=16;i>=0;i--){const t=-a+2*a*i/16;p.push([s*r0*Math.cos(t),r0*Math.sin(t)])}return p};
    asm('/brakes.shoes.'+key+'.'+k,`Brake shoe, ${key.replace('_',' ')}, ${k}`,{explode:[s*.14,0,.03]},()=>{
      P('shoe','Brake shoe',join(move(ext(arc(.147,.150,1.02),.05),0,0,-.04),move(ext(arc(.118,.147,1.13),.004),0,0,-.046)),{mat:'under'});
      P('lining','Brake lining',move(ext(arc(.150,.1555,.94),.048),0,0,-.04),{mat:'lining',ex:[s*.05,0,0]},()=>{for(const z of[-.054,-.026])for(let i=0;i<5;i++){const t=-.75+i*.375;F('brake lining',4,8,[s*.1535*Math.cos(t),.1535*Math.sin(t),z],[s*Math.cos(t),Math.sin(t),0],{type:'rivet',mat:'brass',ex:.03})}});
      P('hold_down','Shoe hold-down spring and pin',join(move(spring(.006,.0009,.014,4,'z'),s*.13,0,-.036),move(cyl(.0018,.05,'z',8),s*.13,0,-.054),move(cyl(.0085,.002,'z',14),s*.13,0,-.028)),{mat:'spring',ex:[0,0,.05]})})}
  for(const [k,y] of[['upper',.094],['lower',-.094]])asm('/brakes.shoes.'+key+'.return_spring_'+k,`Return spring, ${k}`,{},()=>P('spring',`Return spring, ${k}`,join(move(spring(.0055,.0011,.09,14,'x'),0,y,-.041),move(cyl(.0011,.05,'x',6),.065,y,-.041),move(cyl(.0011,.05,'x',6),-.065,y,-.041)),{mat:'spring',ex:[0,0,.09]}));
};

/* one wheel end: local frame at the wheel centre line on the ground plane of the axle, +Z outward, z=0 at the wheel centre plane */
const wheelEnd=(end,side,key)=>{const N=`${end} ${side}`.replace(/^./,c=>c.toUpperCase()).replace('_',' ');
 asm(`/axle.${end}.portal.${side}`,N+' portal gears',{system:'axles',basis:'approximate',source:'Reduction 2.06:1 from '+S.sheet+' Housing shape is modelled by eye.',explode:[0,0,.06]},()=>{
  const out=(r)=>{const p=[];for(let i=0;i<=14;i++){const t=PI*i/14;p.push([.072*r*Math.cos(t),AY+.072*r*Math.sin(t)])}for(let i=0;i<=16;i++){const t=PI+PI*i/16;p.push([.108*r*Math.cos(t),HY+.108*r*Math.sin(t)])}return p};
  const holes=Array.from({length:12},(_,i)=>{const o=out(1.0);const t=i/12*(o.length);const k=Math.floor(t)%o.length,n=(k+1)%o.length,f=t-Math.floor(t);return[(o[k][0]*(1-f)+o[n][0]*f)*.94,HY+((o[k][1]*(1-f)+o[n][1]*f)-HY)*.955]});
  P('housing_inner','Portal housing, inner half',join(move(ext(out(1),.012,[circ(.040,24,0,AY),circ(.036,24,0,HY)]),0,0,-.166),move(ext(out(1),.034,[out(.88)]),0,0,-.143)),{mat:'axle',ex:[0,0,-.05]},()=>{
    F('oil drain plug',18,14,[0,HY-.108,-.14],[0,-1,0],{ex:.12})});
  P('gasket','Portal housing gasket',move(ext(out(1),.001,[out(.88)]),0,0,-.1255),{mat:'gasket',ex:[0,0,.03]});
  P('housing_outer','Portal housing, outer cover',move(ext(out(1),.012,[circ(.034,24,0,AY),circ(.046,24,0,HY)]),0,0,-.119),{mat:'axle',ex:[0,0,.16]},()=>{
    holes.forEach(h=>F('portal housing halves',10,45,[h[0],h[1],-.113],[0,0,1]));FL('input bearing cap',Array.from({length:4},(_,i)=>[.045*Math.cos(i*PI/2+.78),AY+.045*Math.sin(i*PI/2+.78),-.108]),8,20,[0,0,1])});
  P('input_cap','Input bearing cap',move(lathe([[0,-.005],[.055,-.005],[.055,0],[.03,.006],[0,.006]],'z'),0,AY,-.108),{mat:'axle',ex:[0,0,.2]});
  const src='Tooth count chosen to give 2.06:1, the ratio in '+S.sheet+' The real count is not confirmed.';
  P('gear_input','Portal input gear, 17 teeth',move(join(gear(17,.046,.026,.016,'z'),ring(.022,.015,.05,'z',20)),0,AY,-.141),{mat:'gear',basis:'derived',source:src,ex:[0,.04,.10]});
  P('gear_output','Portal output gear, 35 teeth',move(join(gear(35,.0885,.026,.024,'z'),ring(.034,.023,.036,'z',24)),0,HY,-.141),{mat:'gear',basis:'derived',source:src,ex:[0,-.04,.10]});
  P('bearing_input_inner','Input gear bearing, inner',move(bearing(.036,.0225,.013),0,AY,-.163),{mat:'bearing',ex:[0,0,.03]});
  P('bearing_input_outer','Input gear bearing, outer',move(bearing(.034,.0155,.012),0,AY,-.118),{mat:'bearing',ex:[0,0,.13]});
  P('bearing_output_inner','Output gear bearing, inner',move(bearing(.036,.0235,.013),0,HY,-.163),{mat:'bearing',ex:[0,0,.03]});
  P('bearing_output_outer','Output gear bearing, outer',move(bearing(.046,.024,.016),0,HY,-.116),{mat:'bearing',ex:[0,0,.13]});
  P('seal_input','Input shaft seal',move(ring(.036,.0185,.006,'z',28),0,AY,-.1735),{mat:'rubber',ex:[0,0,-.03]});
  P('seal_output','Output shaft seal',move(ring(.046,.029,.007,'z',28),0,HY,-.1045),{mat:'rubber',ex:[0,0,.22]});
  P('breather','Portal breather',move(join(cyl(.005,.02),move(cyl(.008,.01),0,.012,0)),0,AY+.08,-.143),{mat:'brass',ex:[0,.08,0]});
 });
 asm(`/axle.${end}.hub.${side}`,N+' wheel hub',{system:'axles',at:[0,HY,0],explode:[0,0,.2]},()=>{
  P('levelplug','Oil level plug, square drive',join(cyl(.009,.012,'x',16),move(box(.008,.0127,.0127),.008,0,0)),{at:[.108,0,-.14],mat:'zinc',ex:[.12,0,-.2],note:'On the portal housing. Owners report it takes a 1/2 inch square drive.'});
  P('shaft','Hub output shaft',lathe([[0,-.18],[.023,-.18],[.023,-.1],[.028,-.098],[.028,-.03],[.024,-.028],[.024,.035],[.016,.037],[.016,.058],[0,.058]],'z'),{mat:'gear',ex:[0,0,-.04]});
  P('flange','Wheel hub flange',lathe([[.0245,-.05],[.05,-.05],[.05,-.012],[.128,-.008],[.128,.004],[.06,.008],[.055,.042],[.0245,.042],[.0245,-.05]],'z',40),{mat:'cast'},()=>{for(let i=0;i<5;i++)F('wheel',16,58,[.1025*Math.cos(i*.4*PI),.1025*Math.sin(i*.4*PI),.012],[0,0,1],{type:'stud',ex:.09,mat:'steel'})});
  P('bearing_inner','Wheel bearing, inner',move(bearing(.05,.0285,.018),0,0,-.082),{mat:'bearing',ex:[0,0,-.05]});
  P('bearing_outer','Wheel bearing, outer',move(bearing(.05,.0285,.018),0,0,-.06),{mat:'bearing',ex:[0,0,-.03]});
  P('lock_washer','Hub nut lock washer',move(ring(.026,.0165,.002,'z'),0,0,.043),{mat:'zinc',ex:[0,0,.08]});
  P('nut','Hub nut',move(ext(circ(.026,6),.013,[circ(.0162,16)]),0,0,.051),{mat:'zinc',ex:[0,0,.12]});
  P('cap','Hub grease cap',lathe([[.052,.04],[.0545,.04],[.0545,.07],[.045,.078],[0,.08]],'z'),{mat:'rim',ex:[0,0,.18]});
  asm('brake','Back plate and drum',{system:'brakes',at:[0,0,-.012],explode:[0,0,-.1]},()=>{brake(key)});
  P('drum','Brake drum',move(lathe([[.05,.004],[.165,.004],[.172,-.004],[.172,-.066],[.158,-.066],[.158,-.004],[.05,-.004],[.05,.004]],'z',56),0,0,-.012),{mat:'cast',basis:'derived',source:'Drum brakes on all wheels from '+S.wiki+' Drum diameter is modelled by eye.',ex:[0,0,.14]},()=>FC('brake drum to hub',2,.075,8,16,[0,0,-.0075],'z',1,{type:'screw'}));
 });
 wheel('/wheels.'+key,{at:[0,HY,0],name:N+' wheel'});
};

const diff=(z,front)=>asm('differential','Differential and final drive',{system:'axles',at:[0,AY,z],source:'Final drive 2.91:1 and vacuum differential lock from '+S.sheet+' Shapes are modelled by eye.',explode:[0,0,0]},()=>{const f=front==='front'?-1:1; // pinion points to the middle of the vehicle
 P('housing','Axle housing, centre',join(lathe([[.13,-.075],[.168,-.075],[.187,-.045],[.194,-.012],[.194,.012],[.187,.045],[.168,.075],[.13,.075],[.16,.055],[.168,0],[.16,-.055],[.13,-.075]],'x',44)),{mat:'axle',note:'Lowest point set to 380 mm ground clearance.',basis:'derived',source:'Ground clearance 380 mm from '+S.sheet},()=>{
   F('axle oil drain plug',18,16,[0,-.189,0],[0,-1,0],{ex:.12});F('axle oil filler plug',18,16,[-f*.075,-.03,.13],[-f,0,0],{ex:.12})});
 P('carrier','Differential carrier (pinion housing)',lathe([[.165,0],[.168,0],[.168,.012],[.11,.03],[.06,.09],[.052,.14],[.038,.14],[.038,.09],[.09,.02],[.165,0]].map(([r,x])=>[r,f>0?x+.075:-(x+.075)]).sort((a,b)=>0),'x',40),{mat:'axle',ex:[f*.42,0,0]},()=>FC('differential carrier',10,.155,10,30,[f*.088,0,0],'x',f));
 P('carrier_gasket','Differential carrier gasket',move(ring(.168,.13,.001,'x',44),f*.0755,0,0),{mat:'gasket',ex:[f*.2,0,0]});
 P('cover','Differential cover',lathe([[0,.05],[.09,.046],[.14,.02],[.150,.006],[.168,.006],[.168,0],[.146,0],[.085,.040],[0,.044]].map(([r,x])=>[r,-f*(x+.0755)]),'x',44),{mat:'axle',ex:[-f*.35,0,0]},()=>FC('differential cover',10,.159,8,20,[-f*.0815,0,0],'x',-f));
 const src='Tooth count chosen to give 2.91:1, the ratio in '+S.sheet+' The real count is not confirmed.';
 P('crown_wheel','Crown wheel, 32 teeth',move(join(gear(32,.112,.018,.062,'z'),cone(.112,.085,.012,'z',32).translate(0,0,.014)),0,0,.03),{mat:'gear',basis:'derived',source:src,ex:[f*.16,0,.09]},()=>FC('crown wheel to differential case',8,.072,10,24,[0,0,.05],'z',1));
 P('pinion','Drive pinion, 11 teeth',join(move(gear(11,.042,.04,0,'x',.22),f*.088,0,0),move(cyl(.0175,.13,'x'),f*.16,0,0)),{mat:'gear',basis:'derived',source:src,ex:[f*.58,0,0]});
 P('pinion_bearing_inner','Pinion bearing, inner',move(bearing(.038,.018,.02,'x'),f*.125,0,0),{mat:'bearing',ex:[f*.62,0,0]});
 P('pinion_bearing_outer','Pinion bearing, outer',move(bearing(.038,.018,.018,'x'),f*.185,0,0),{mat:'bearing',ex:[f*.70,0,0]});
 P('pinion_seal','Pinion seal',move(ring(.038,.021,.008,'x'),f*.205,0,0),{mat:'rubber',ex:[f*.76,0,0]});
 P('pinion_flange','Pinion flange',join(move(cyl(.046,.010,'x'),f*.236,0,0),move(ring(.025,.0176,.03,'x'),f*.222,0,0)),{mat:'steel',ex:[f*.82,0,0]},()=>F('pinion flange',16,0,[f*.241,0,0],[f,0,0],{type:'nut'}));
 asm('centre','Differential gears',{explode:[f*.16,0,0]},()=>{
  P('case','Differential case',lathe([[.026,-.075],[.034,-.075],[.034,-.05],[.058,-.045],[.058,.02],[.084,.021],[.084,.029],[.034,.029],[.034,.075],[.026,.075],[.026,.02],[.05,.018],[.05,-.038],[.026,-.044],[.026,-.075]],'z',32),{mat:'cast'});
  for(const s of[1,-1]){P('side_gear_'+(s>0?'right':'left'),`Side gear, ${s>0?'right':'left'}`,move(join(cone(s>0?.022:.036,s>0?.036:.022,.014,'z',16),ring(.024,.015,.02,'z')),0,0,s*.022-.012),{mat:'gear',ex:[0,0,s*.13]});
   P('spider_gear_'+(s>0?'upper':'lower'),`Differential pinion gear, ${s>0?'upper':'lower'}`,move(gear(10,.021,.013,.007,'y',.2),0,s*.031,-.012),{mat:'gear',ex:[0,s*.1,0]});
   P('bearing_'+(s>0?'right':'left'),`Differential bearing, ${s>0?'right':'left'}`,move(bearing(.052,.0345,.018),0,0,s*.066),{mat:'bearing',ex:[0,0,s*.09]})}
  P('spider_shaft','Differential pinion shaft',move(cyl(.0068,.1,'y',14),0,0,-.012),{mat:'gear',ex:[.12,0,0]});
 });
 asm(`/axle.${front}.difflock`,'Differential lock',{explode:[0,.1,-.05]},()=>{
  P('sleeve','Lock sleeve',move(join(ring(.040,.028,.02,'z'),gear(24,.044,.008,.028,'z')),0,0,-.092),{mat:'gear',ex:[0,0,-.1]});
  P('fork','Lock shift fork',join(move(ext([[-.05,.0],[-.044,.0],[-.03,.035],[0,.045],[.03,.035],[.044,0],[.05,0],[.036,.043],[.012,.056],[.012,.10],[-.012,.10],[-.012,.056],[-.036,.043]],.008),0,0,-.092)),{mat:'cast',ex:[0,.06,-.04]});
  P('rod','Lock shift rod',move(cyl(.006,.11,'z',14),0,.098,-.12),{mat:'steel',ex:[0,.09,-.08]});
  asm('actuator','Lock vacuum actuator',{},()=>{P('chamber','Lock vacuum chamber',move(lathe([[0,-.028],[.036,-.028],[.045,-.01],[.05,-.003],[.05,.003],[.045,.01],[.036,.028],[0,.028]],'z'),0,.098,-.20),{mat:'under',ex:[0,.05,-.2]},()=>{for(let i=0;i<6;i++)F('lock vacuum chamber',5,12,[.047*Math.cos(i*PI/3),.098+.047*Math.sin(i*PI/3),-.197],[0,0,1])});
   P('diaphragm','Lock vacuum diaphragm',move(lathe([[.007,-.0006],[.047,-.0006],[.047,.0006],[.007,.0006],[.007,-.0006]],'z'),0,.098,-.2),{mat:'rubber',ex:[0,.05,-.13]})});
  P('hose','Lock vacuum hose',pipe([[0,.098,-.228],[0,.12,-.245],[f*.02,.19,-.24],[f*.06,.24,-.2]],.005),{mat:'rubber',ex:[0,.14,-.12]});
  P('switch','Lock indicator switch',move(join(cyl(.007,.02),move(cyl(.0095,.008,'y',6),0,.006,0)),0,.118,-.13),{mat:'brass',ex:[0,.15,0]});
 });
});

const leafPack=(s,o)=>{const L=o.half||.56,n=o.leaves||6,y=o.y;
 asm('spring','Leaf spring',{system:'suspension',explode:[0,0,s*.02]},()=>{
  for(let i=0;i<n;i++){const l=L*(1-i*.135),p=[],q=[],t=.0075,yy=x=>y-i*(t+.0005)+.055*(x/L)**2;for(let k=0;k<=18;k++){const x=-l+2*l*k/18;p.push([x,yy(x)+t/2]);q.push([x,yy(x)-t/2])}
   const g=[ext([...p,...q.reverse()],.06)];if(!i)for(const e of[1,-1])g.push(ring(.0195,.0135,.06,'z').translate(e*(L+.012),y+.055+.012,0));
   P('leaf_'+(i+1),i?`Spring leaf ${i+1}`:'Main spring leaf',join(g),{mat:'leaf',ex:[0,-.035*i,0]})}
  F('spring centre',10,n*8+22,[0,y+.012,0],[0,1,0],{type:'cap',nut:n*.008+.014,ex:.1});
  for(const e of[1,-1]){P('clip_'+(e>0?'front':'rear'),`Spring clip, ${e>0?'front':'rear'}`,move(ext(rrect(-.034,-.03,.034,.02,.003,2),.022,[rrect(-.031,-.027,.031,.017,.002,2)]).rotateY(PI/2),e*L*.62,y+.012,0),{mat:'steel',ex:[0,.05,0]},()=>F('spring clip',8,70,[e*L*.62,y+.026,.034],[0,0,1],{nut:.068}));
   P('bush_'+(e>0?'front':'rear'),`Spring eye bush, ${e>0?'front':'rear'}`,move(join(ring(.0133,.0085,.07,'z'),ring(.018,.0085,.004,'z').translate(0,0,.034),ring(.018,.0085,.004,'z').translate(0,0,-.034)),e*(L+.012),y+.067,0),{mat:'rubber',ex:[0,0,s*.1]});
   F('spring eye',16,95,[e*(L+.012),y+.067,s*.042],[0,0,s],{nut:.084,ex:.16})}
 })};

export const SPRING_Z=.42;
/* complete axle. x: position, id: 'axle.front' style, front: steered */
export const axle=(end,name,x,front,o={})=>asm('/axle.'+end,name,{system:'axles',at:[x,0,0],basis:'derived',source:'Position from the 2300 mm wheelbase and 1540 mm track in '+S.sheet,explode:[0,-.25,0]},()=>{const W=o.w||0; // extra half track
 const dz=.0;diff(dz,end);const f=front?1:-1;
 P('breather','Axle breather',join(move(cyl(.005,.024),0,AY+.2,-.06),move(cyl(.009,.012),0,AY+.215,-.06),pipe([[0,AY+.22,-.06],[0,AY+.25,-.07],[f*.02,AY+.29,-.12],[f*.03,AY+.31,-.2]],.004)),{mat:'brass',ex:[0,.14,0]});
 for(const [side,s] of[['right',1],['left',-1]])asm('housing.'+side,side==='right'?'Axle tube and shaft, right':'Axle tube and shaft, left',{explode:[0,0,s*.05]},()=>{
  const key=end+'_'+side,E=front?.47:.60;
  P('axle_tube','Axle tube',join(move(ring(.045,.037,E+W-.07,'z'),0,AY,s*(E+W+.07)/2),move(ring(front?.085:.075,.037,.012,'z'),0,AY,s*(E+W))),{mat:'axle',ex:[0,0,s*.05],basis:'approximate'});
  P('half_shaft','Half shaft',move(join(cyl(.0165,(front?.50:.55)+W,'z',20),gear(18,.0185,.04,0,'z').translate(0,0,s*((front?.25:.275)+W/2-.02))),0,AY,s*((front?.52:.62)+W)/2),{mat:'gear',ex:[0,0,s*.45]});
  P('shaft_seal','Half shaft seal',move(ring(.0365,.0175,.008,'z'),0,AY,s*(E+W-.03)),{mat:'rubber',ex:[0,0,s*.3]});
  P('spring_pad','Spring pad',move(join(box(.12,.018,.075),box(.08,.04,.05).translate(0,-.02,0)),0,AY+.055,s*SPRING_Z),{mat:'axle',ex:[0,.03,0]});
  if(!front)FC('portal housing to axle',8,.062,12,30,[0,AY,s*(E+W-.007)],'z',-s,{a0:.2});
  if(front){asm(`/axle.${end}.swivel.${side}`,`Steering swivel, ${side}`,{system:'axles',at:[0,AY,s*(.53+W)],rot:[0,s>0?0:PI,0],explode:[0,0,.06]},()=>{
    P('yoke','Axle end yoke',join(move(ring(.085,.05,.012,'z'),0,0,-.05),...[1,-1].map(k=>move(box(.05,.012,.055),0,k*.064,-.022)),...[1,-1].map(k=>move(ring(.027,.0145,.016,'y'),0,k*.068,0))),{mat:'axle'},()=>FC('swivel to axle',8,.074,10,28,[0,0,-.044],'z',1,{a0:.2}));
    P('knuckle','Steering knuckle',join(lathe([[.079,-.01],[.098,-.01],[.098,.06],[.05,.064],[.05,.058],[.088,.05],[.082,.01],[.079,-.01]],'z'),...[1,-1].map(k=>move(ring(.03,.0145,.026,'y'),0,k*.098,0))),{mat:'axle',ex:[0,0,.12]},()=>FC('knuckle to portal housing',8,.075,12,32,[0,0,.052],'z',-1,{a0:.4}));
    for(const [k,e] of[['upper',1],['lower',-1]]){P('kingpin_'+k,`King pin, ${k}`,move(join(cyl(.014,.055),move(cyl(.034,.008),0,e*.026,0)),0,e*.093,0),{mat:'steel',ex:[0,e*.13,0]},()=>FC(`king pin cap, ${k}`,4,.026,8,22,[0,e*.123,0],'y',e,{a0:.78}));
      P('kingpin_bearing_'+k,`King pin bearing, ${k}`,move(bearing(.023,.0142,.014,'y'),0,e*.078,0),{mat:'bearing',ex:[0,e*.07,0]});
      P('kingpin_shim_'+k,`King pin shim, ${k}`,move(ring(.034,.015,.001,'y'),0,e*.1155,0),{mat:'brass',ex:[0,e*.1,0]})}
    P('grease_nipple','King pin grease nipple',move(join(cyl(.003,.012),ball(.0032,10,8).translate(0,.007,0)),0,.130,0),{mat:'brass',ex:[0,.2,0]});
    asm(`/axle.${end}.cvjoint.${side}`,`CV joint, ${side}`,{explode:[0,0,.09]},()=>{
     P('outer_race','CV joint outer race',join(lathe([[.034,-.022],[.046,-.022],[.047,.0],[.042,.022],[.02,.032],[.0165,.036],[.0165,.115],[0,.115]],'z'),lathe([[0,.024],[.036,.018],[.041,0],[.034,-.022]],'z')),{mat:'gear'});
     P('inner_race','CV joint inner race',join(gear(6,.028,.024,.0168,'z',.25)),{mat:'gear',ex:[0,0,-.1]});
     P('cage','CV joint cage',lathe([[.029,-.011],[.0335,-.011],[.0365,0],[.0335,.011],[.029,.011],[.0315,0],[.029,-.011]],'z'),{mat:'steel',ex:[0,0,-.06]});
     for(let i=0;i<6;i++)P('ball_'+(i+1),`CV joint ball ${i+1}`,ball(.008,14,10),{at:[.034*Math.cos(i*PI/3),.034*Math.sin(i*PI/3),0],mat:'bearing',ex:[.03*Math.cos(i*PI/3),.03*Math.sin(i*PI/3),-.05]})});
    asm(`/axle.${end}.cvboot.${side}`,`CV boot, ${side}`,{explode:[0,0,-.02]},()=>{
     P('boot','CV boot',lathe([[.050,-.046],[.054,-.046],[.054,-.040],[.060,-.034],[.052,-.028],[.062,-.021],[.053,-.014],[.064,-.007],[.055,.0],[.066,.007],[.058,.014],[.072,.021],[.072,.030],[.069,.030],[.069,.023],[.055,.0],[.050,-.03],[.050,-.046]],'z',40),{mat:'rubber',ex:[0,0,-.05]});
     P('clamp_inner','CV boot clamp, inner',move(ring(.0555,.054,.006,'z'),0,0,-.043),{mat:'zinc',ex:[0,0,-.09]});P('clamp_outer','CV boot clamp, outer',move(ring(.0735,.072,.007,'z'),0,0,.0255),{mat:'zinc',ex:[0,0,.03]})});
    P('steering_arm','Steering arm',move(ext([[-.03,-.02],[.0,-.03],[.03,-.02],[.03,.02],[-.02,.025],[-.16,.018],[-.175,0],[-.16,-.018]],.022,[circ(.009,14,-.158,0)]).rotateX(PI/2),-.01,-.135,-.015),{mat:'axle',ex:[0,-.12,0]},()=>FL('steering arm',[[-.03,-.147,-.024],[.012,-.147,-.024],[-.03,-.147,-.002],[.012,-.147,-.002]],12,34,[0,-1,0]))})}
  asm('wheel_end',`Wheel end frame`,{virtual:1,at:[0,0,s*(.77+W)],rot:[0,s>0?0:PI,0],explode:[0,0,.12]},()=>wheelEnd(end,side,key));
  if(!o.noSpring){asm(`/suspension.${end}.${side}`,`Suspension, ${end.replace('_',' ')} ${side}`,{system:'suspension',at:[0,0,s*SPRING_Z],explode:[0,.02,0]},()=>{const y=AY+.112,L=.56;leafPack(s,{y});
   P('u_bolt_plate','U-bolt plate',move(box(.13,.012,.10),0,AY-.065,0),{mat:'steel',ex:[0,-.1,0]});
   for(const e of[1,-1]){P('u_bolt_'+(e>0?'front':'rear'),`Spring U-bolt, ${e>0?'front':'rear'}`,(()=>{const a=.037,t=y+.02,b=AY-.1;return pipe([[e*.05,b,-a],[e*.05,(t+b)/2,-a],[e*.05,t-.008,-a],[e*.05,t,-a+.008],[e*.05,t,0],[e*.05,t,a-.008],[e*.05,t-.008,a],[e*.05,(t+b)/2,a],[e*.05,b,a]],.0065,{n:50})})(),{mat:'zinc',ex:[0,.14,0]},()=>{for(const z of[-.037,.037])F('spring U-bolt',14,0,[e*.05,AY-.071,z],[0,-1,0],{type:'nut',ex:.16})})}
   P('bump_stop','Bump stop',lathe([[.028,0],[.026,.02],[.018,.045],[0,.05],[0,0]].map(([r,v])=>[r,-v]).reverse(),'y').translate(0,.80,0),{mat:'rubber',ex:[0,.06,0]},()=>F('bump stop',10,25,[0,.80,0],[0,1,0]));
   const sx=f*-1; // shackle end faces the middle of the vehicle for front, tail for rear
   const e=front?-1:-1;
   P('hanger_fixed','Spring hanger, fixed end',(()=>{const px=-e*(L+.012),g=[1,-1].map(k=>move(ext([[-.03,.0],[.03,0],[.045,.085],[-.045,.085]],.006,[circ(.0082,14,0,.02)]),px,y+.047,k*.0385));return join(g)})(),{mat:'frame',ex:[0,.08,0]},()=>FL('spring hanger',[[-e*(L+.012)-.03,y+.118,-.0415],[-e*(L+.012)+.03,y+.118,-.0415]],10,28,[0,0,-1]));
   P('shackle','Spring shackle',join(...[1,-1].map(k=>move(ext(rrect(-.018,-.018,.018,.088,.0175,6),.006,[circ(.0082,14),circ(.0082,14,0,.07)]),e*(L+.012),y+.067,k*.0385))),{mat:'steel',ex:[0,.0,.1]});
   P('shackle_hanger','Shackle hanger tube',move(ring(.018,.0085,.07,'z'),e*(L+.012),y+.137,0),{mat:'frame',ex:[0,.08,0]});
   F('shackle, upper',16,95,[e*(L+.012),y+.137,s*.042],[0,0,s],{nut:.084,ex:.16});
   asm('damper','Shock absorber',{explode:[f*.12,0,s*.06]},()=>{const q=f*.13,z=s*-.075;
    P('tube','Shock absorber tube',move(cyl(.024,.17),q,AY+.075,z),{mat:'under'});P('rod','Shock absorber rod',move(cyl(.0065,.14),q,AY+.22,z),{mat:'chrome',ex:[0,.09,0]});P('shield','Shock absorber dust shield',move(ring(.0285,.0265,.15),q,AY+.215,z),{mat:'under',ex:[0,.18,0]});
    for(const [k,yy] of[['lower',AY-.025],['upper',AY+.305]]){P('eye_'+k,`Shock absorber eye, ${k}`,move(ring(.017,.0115,.028,'z'),q,yy,z),{mat:'steel',ex:[0,k==='upper'?.2:-.03,0]});P('bush_'+k,`Shock absorber bush, ${k}`,move(ring(.0114,.0062,.034,'z'),q,yy,z),{mat:'rubber',ex:[0,k==='upper'?.2:-.03,.05]});F(`shock absorber, ${k}`,12,60,[q,yy,z+.019],[0,0,1],{nut:.038})}
    P('bracket_lower','Shock absorber bracket, lower',move(box(.05,.05,.006),q*.75,AY-.03,z-.021),{mat:'axle',ex:[0,-.06,0]})})})}
 });
 if(front)asm('/steering.tierod','Tie rod',{system:'steering',explode:[-.2,-.06,0]},()=>{const y=AY-.165,x=-.168,z=.515+W;
  P('tube','Tie rod tube',move(cyl(.0145,2*z-.12,'z'),x,y,0),{mat:'steel'});
  for(const [k,s] of[['right',1],['left',-1]]){P('end_'+k,`Tie rod end, ${k}`,join(move(cyl(.0095,.09,'z'),x,y,s*(z-.05)),move(ball(.019),x,y,s*z),move(cone(.007,.0085,.045),x,y+.025,s*z)),{mat:'cast',ex:[0,0,s*.12]});P('boot_'+k,`Tie rod end boot, ${k}`,move(lathe([[.018,-.006],[.018,0],[.009,.012],[.008,.012],[.008,-.006],[.018,-.006]]),x,y+.017,s*z),{mat:'rubber',ex:[0,.04,s*.12]});
   F(`tie rod end, ${k}`,14,0,[x,y+.047,s*z],[0,1,0],{type:'nut'});
   P('clamp_'+k,`Tie rod clamp, ${k}`,move(ring(.019,.0148,.018,'z'),x,y,s*(z-.075)),{mat:'zinc',ex:[0,0,s*.05]},()=>F('tie rod clamp',8,30,[x+.012,y-.018,s*(z-.075)],[1,0,0],{nut:.024}))}});
 const nm=end.replace('_',' ');asm('/brakes.lines.'+end,`Brake lines, ${nm} axle`,{system:'brakes',explode:[f*.1,.08,0]},()=>{
  P('tee','Brake line tee',move(join(box(.022,.016,.03),cyl(.006,.02).translate(0,.014,0)),f*.04,AY+.19+.004,0),{mat:'brass'},()=>F('brake line tee',6,24,[f*.054,AY+.194,0],[f,0,0]));
  asm('/brakes.hoses.'+end,`Brake hoses, ${nm} axle`,{},()=>{P('centre','Flexible brake hose to frame',pipe([[f*.04,AY+.21,0],[f*.07,AY+.25,.03],[f*.13,AY+.26,.12],[f*.14,AY+.25,.3]],.0055),{mat:'rubber',ex:[0,.1,0]});
  if(front)for(const [k,s] of[['right',1],['left',-1]])P(k,`Flexible brake hose, ${k} wheel`,pipe([[f*.05,AY+.03,s*(.46+W)],[f*.09,AY+.08,s*(.52+W)],[f*.08,AY+.05,s*(.62+W)],[f*.02,HY+.118,s*(.68+W)]],.005),{mat:'rubber',ex:[0,.08,s*.15]})});
  for(const [k,s] of[['right',1],['left',-1]])P('pipe_'+k,`Brake pipe, ${k}`,pipe([[f*.04,AY+.194,s*.015],[f*.04,AY+.15,s*.10],[f*.045,AY+.045,s*.2],[f*.05,AY+.03,s*.36],[f*.05,AY+.03,s*(.46+W)]],.0025,{s:6}),{mat:'copper',ex:[0,.04,s*.1]});
 });
});
