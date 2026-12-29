import {axle} from './axle.mjs';import {engine,cooling,exhaust,fuel} from './engine.mjs';import {clutch,gearbox,transfer,propshaft} from './driveline.mjs';import {frame,steering,brakes,vacuum,electrical} from './chassis.mjs';import {body,loadbed} from './body.mjs';import {S} from './sources.mjs';
const X=1.10,Y=.90,TX=-.20,OUT=-.225;
const common=(rears,end,o={})=>{
 const front=1.98,rf=o.frameEnd??end+.02;
 frame(front,rf,[1.93,1.26,.42,-.02,...rears.map(r=>r+.42),rf+.05].filter((x,i,a)=>a.findIndex(y=>Math.abs(y-x)<.12)===i));
 axle('front','Front axle',1.15,true);
 if(rears.length===1)axle('rear','Rear axle',rears[0],false);else rears.forEach((r,i)=>axle(i?'rear_'+(i+1):'rear',`Rear axle ${i+1}`,r,false));
 engine(X,Y);cooling(1.80);clutch(X-.343,Y);gearbox(X-.343-.135,Y,rears.length>1);transfer(TX,Y);
 const gy=Y,go=X-.343-.135-.29-.072-.0245;
 propshaft('front','Propeller shaft, front axle',[TX+.1245,Y+OUT,0],[1.15-.241,.575,0]);
 propshaft('rear',rears.length>1?'Propeller shaft, rear axle 1':'Propeller shaft, rear axle',[rears[0]+.241,.575,0],[TX-.1245,Y+OUT,0]);
 if(rears.length>1)propshaft('rear_2','Propeller shaft, rear axle 2',[rears[1]+.241,.575,0],[rears[0]-.10,.575,0]);
 propshaft('centre','Propeller shaft, gearbox to transfer case',[TX+.1245,Y,0],[go,Y,0],{explode:[0,-.4,0]});
 exhaust(X,rf);fuel();steering();brakes(rears);vacuum(rears);electrical();
};
export const versions={
 'c303-tgb11':{name:'Volvo C303, Tgb 11',facts:{wheelbase:{value:'2300 mm',source:S.sheet},track:{value:'1540 mm',source:S.sheet},groundClearance:{value:'380 mm',source:S.sheet},length:{value:'4350 mm',source:S.wiki},width:{value:'1930 mm',source:S.wiki},height:{value:'2170 mm',source:S.wiki},tyres:{value:'280/85R16',source:S.sheet}},
  build(){common([-1.15],-1.99);body({end:-1.99,rears:[-1.15]})}},
 'c304-tgb13':{name:'Volvo C304, Tgb 13',facts:{wheelbase:{value:'2300 mm + 1000 mm',source:S.six},length:{value:'5350 mm',source:S.six},width:{value:'1930 mm',source:S.six},height:{value:'2170 mm',source:S.six}},
  build(){common([-1.15,-2.15],-2.99);body({end:-2.99,rears:[-1.15,-2.15]})}},
 'c306-tgb20':{name:'Volvo C306, Tgb 20',facts:{wheelbase:{value:'2700 mm + 1000 mm',source:S.six},length:{value:'6050 mm',source:S.six},width:{value:'2140 mm',source:S.six},height:{value:'2800 mm',source:S.six}},
  build(){common([-1.55,-2.55],-3.83,{});body({end:.30,rears:[-1.55,-2.55],cab:true});loadbed({front:.20,end:-3.90,rears:[-1.55,-2.55],w:1.07,floorY:1.11,top:2.80})}}
};
