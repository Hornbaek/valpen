import {axle,bogie} from './axle.mjs';import {engine,cooling,exhaust,fuel} from './engine.mjs';import {clutch,gearbox,transfer,propshaft} from './driveline.mjs';import {frame,steering,brakes,vacuum,electrical} from './chassis.mjs';import {body,loadbed} from './body.mjs';import {S} from './sources.mjs';
const X=1.10,Y=.90,TX=.232,OUT=-.225;
// leaf part numbers, catalogue pages 72-405 and 73-415; an empty entry is listed without a number
const LEAF7=['214274-3','214275-0','214277-6','214281-8','214284-2','',''],LEAF8=['214274-3','214276-8','214278-4','214280-0','214283-4','','',''],LEAFR=LEAF8;
// axle: p = catalogue page, no = axle number, casing number; sr and sl = drive shafts
const C='Volvo C3-series parts catalogue';
const G29={ratio:'2.91',ratioText:`2.91:1 from ${S.sheet} and the ${C} page 46-317.`,teeth:[11,32],crown:'644700-7',sleeve:'644110-9',dpg:'46-315',front:{a:{p:'46-297',no:'1520431-6',casing:'1522469-4'}},rear:{a:{p:'46-303',no:'1520435-7',casing:'1522470-2'}}};
const G34={ratio:'3.44',ratioText:`3.44:1 from the ${C} page 46-315.`,teeth:[9,31],crown:'643670-3',sleeve:'644110-9',dpg:'46-315',front:{a:{p:'46-297',no:'1520430-8',casing:'1522469-4'}},rear:{pto:true,crown:'644105-9',sleeve:'644111-7',a:{p:'46-309',no:'1520433-2',casing:'1522471-0'}},rear_2:{a:{p:'46-303',no:'1520434-0',casing:'1522472-8',sr:'643669-5',sl:'643668-7'}}};
const G37={ratio:'3.67',ratioText:`3.67:1 from the ${C} page 46-319.`,teeth:[9,33],crown:'1522991-7',sleeve:'644110-9',dpg:'46-319',front:{a:{p:'46-301',no:'1520508-1',casing:'1522469-4'}},rear:{pto:true,four:true,crown:'1522997-4',sleeve:'644111-7',a:{p:'46-309',no:'1520433-2',casing:'1522471-0'}},rear_2:{four:true,a:{p:'46-307',no:'1520506-5',casing:'1522472-8',sr:'643669-5',sl:'643668-7'}}};
const common=(rears,end,o={})=>{
 const front=1.98,rf=o.frameEnd??end+.02;
 frame(front,rf,o.cross,{no:o.frameNo,rear:o.rearCross});
 const six=rears.length>1,g=o.gear;
 axle('front','Front axle',1.15,true,{...g,...g.front,leaves:six?LEAF8:LEAF7,no:six?'257552-0':'257551-2',lpg:'72-405'});
 if(!six)axle('rear','Rear axle',rears[0],false,{...g,...g.rear,leaves:LEAFR,no:'257552-0',lpg:'73-415'});
 else{rears.forEach((r,i)=>axle(i?'rear_2':'rear',i?'Rear axle, second':'Rear axle, first',r,false,{...g,...(i?g.rear_2:g.rear),six:true}));bogie((rears[0]+rears[1])/2,o.c306)}
 engine(X,Y);cooling(1.80);clutch(X-.343,Y);gearbox(X-.343-.135,Y,o.c306);transfer(TX,Y,o.c306); // the transfer case is bolted to the back of the gearbox
 const q=k=>({pg:o.ps.pg,no:o.ps[k][0],bellows:o.ps[k][1],yoke:o.ps[k][2]});
 propshaft('front','Propeller shaft, front axle',[TX+.1995,Y+OUT,0],[1.15-.241,.575,0],q('front'));
 propshaft('rear',rears.length>1?'Propeller shaft, rear axle 1':'Propeller shaft, rear axle',[rears[0]+.241,.575,0],[TX-.1595,Y+OUT,0],q('rear'));
 if(rears.length>1)propshaft('rear_2','Propeller shaft, rear axle 2',[rears[1]+.241,.575,0],[rears[0]-.221,.775,.045],q('rear_2'));
 exhaust(X,o.c306);fuel(o.c306);steering();brakes(rears,TX,Y+OUT);vacuum(rears,TX,Y);electrical([[TX-.02,.945,-.24],[TX-.12,.90,-.03],[TX-.106,Y+OUT+.05,.10],[TX-.106,Y+OUT+.032,.075]]);
};
export const versions={
 'c303-tgb11':{name:'Volvo C303, Tgb 11',facts:{wheelbase:{value:'2300 mm',source:S.sheet},track:{value:'1540 mm',source:S.sheet},groundClearance:{value:'380 mm',source:S.sheet},length:{value:'4350 mm',source:S.wiki},width:{value:'1930 mm',source:S.wiki},height:{value:'2170 mm',source:S.wiki},tyres:{value:'280/85R16',source:S.sheet}},
  build(){common([-1.15],-1.99,{gear:G29,cross:[1.95,-.50,-1.92],frameNo:'1563745-7',rearCross:'1565350-4',ps:{pg:'45-287',front:['262257-9','232352-5'],rear:['262256-1','232353-3']}});body({end:-1.99,rears:[-1.15]})}},
 'c304-tgb13':{name:'Volvo C304, Tgb 13',facts:{wheelbase:{value:'2300 mm + 1000 mm',source:S.six},length:{value:'5350 mm',source:S.six},width:{value:'1930 mm',source:S.six},height:{value:'2170 mm',source:S.six}},
  build(){common([-1.15,-2.15],-2.99,{gear:G34,cross:[1.95,-.50,-1.65,-2.92],frameNo:'1560405-1',rearCross:'1565350-4',ps:{pg:'45-289',front:['262257-9','232352-5','232401-0'],rear:['262254-6','232352-5','232401-0'],rear_2:['262255-3','232398-8','232349-1']}});body({end:-2.99,rears:[-1.15,-2.15]})}},
 'c306-tgb20':{name:'Volvo C306, Tgb 20',facts:{wheelbase:{value:'2700 mm + 1000 mm',source:S.six},length:{value:'6050 mm',source:S.six},width:{value:'2140 mm',source:S.six},height:{value:'2800 mm',source:S.six}},
  build(){common([-1.55,-2.55],-3.83,{gear:G37,c306:true,cross:[1.95,-.70,-2.05,-3.76],frameNo:'1566004-6',ps:{pg:'45-291',front:['262262-9','232352-5','232401-0'],rear:['262263-7','232353-3','232401-0'],rear_2:['262255-3','232398-8','232349-1']}});body({end:.30,rears:[-1.55,-2.55],cab:true,c306:true});loadbed({front:.20,end:-3.90,rears:[-1.55,-2.55],w:1.07,floorY:1.11,top:2.80})}}
};
