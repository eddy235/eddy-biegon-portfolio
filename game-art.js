// Original sprite artwork and five environment palettes, rendered locally.
import {VIEW} from './game-engine.js';
import {objectives} from './game-levels.js';
export const PALETTES={
 city:{sky:'#101a30',horizon:'#364b66',far:'#18243d',mid:'#263a51',light:'#64d9f9',warm:'#ff717e',ground:'#172537',metal:'#425365'},
 rail:{sky:'#17282d',horizon:'#6c6d50',far:'#253c3c',mid:'#344b49',light:'#aadabf',warm:'#ffbf6d',ground:'#1a2c2b',metal:'#5e6960'},
 foundry:{sky:'#27181d',horizon:'#a74d30',far:'#39272b',mid:'#663c32',light:'#ffc47a',warm:'#ff6e3e',ground:'#302b31',metal:'#78604f'},
 sky:{sky:'#161a3a',horizon:'#69769b',far:'#282d4e',mid:'#3e4b70',light:'#a0e7ff',warm:'#fda6d4',ground:'#253149',metal:'#6f809a'},
 core:{sky:'#110e26',horizon:'#43336b',far:'#201937',mid:'#32294f',light:'#c29aff',warm:'#ff6081',ground:'#211d35',metal:'#62597c'}
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));}
function path(c,points,color,stroke='#0b1422',width=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='miter';c.stroke();}}
function segment(c,x1,y1,x2,y2,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function circle(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function label(c,str,x,y,color='#bed4e8',size=12,align='left'){c.font=`bold ${size}px ui-monospace,monospace`;c.textAlign=align;c.fillStyle=color;c.fillText(str,Math.round(x),Math.round(y));c.textAlign='left';}
function glow(c,x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function limb(c,hip,knee,ankle,palette,thick=9){segment(c,...hip,...knee,'#0b1421',thick+4);segment(c,...knee,...ankle,'#0b1421',thick+3);segment(c,...hip,...knee,palette[0],thick);segment(c,...knee,...ankle,palette[1],thick-1);segment(c,hip[0]-2,hip[1],knee[0]-2,knee[1],palette[2],2);circle(c,...knee,5,palette[1]);box(c,ankle[0]-5,ankle[1]-3,18,7,'#0b1621');box(c,ankle[0]+4,ankle[1]-3,9,3,palette[2]);}
const spriteCache=new Map();
function actorFrame(id,frame=0,pose='run'){
 const key=`${id}:${frame}:${pose}`;if(spriteCache.has(key))return spriteCache.get(key);
 const image=document.createElement('canvas');image.width=128;image.height=128;const c=image.getContext('2d');c.translate(57,117);
 const atlas=id==='atlas',enemy=['walker','scout','heavy'].includes(id),heavy=id==='heavy';const t=frame/8*Math.PI*2;
 const stride=pose==='jump'?8:pose==='idle'||pose==='shoot'?0:Math.sin(t)*11,bob=pose==='run'?Math.abs(Math.sin(t))*1.5:0;
 c.translate(0,-bob);
 if(atlas){
  limb(c,[-12,-43],[-15+stride*.6,-23],[-15+stride,-5],['#71889c','#3e566d','#b7d0dc'],13);
  limb(c,[13,-43],[13-stride*.6,-23],[13-stride,-5],['#9db1bd','#5c7183','#e4f2f2'],13);
  path(c,[[-22,-79],[-12,-89],[17,-88],[27,-76],[23,-46],[10,-38],[-19,-44]],'#50697c');
  path(c,[[-17,-76],[17,-77],[20,-52],[8,-45],[-15,-49]],'#8aa1b1');path(c,[[-12,-72],[13,-73],[10,-53],[-9,-54]],'#213d50');
  box(c,-8,-66,16,4,'#75e6ff');box(c,-3,-60,6,9,'#e8af67');box(c,-20,-79,8,26,'#aac1c9');segment(c,-21,-76,-22,-51,'#ddf4f7',2);
  path(c,[[-13,-105],[13,-105],[20,-95],[13,-83],[-11,-84],[-18,-95]],'#9cb7c3');path(c,[[-12,-100],[12,-100],[14,-92],[-13,-92]],'#183b4c');
  box(c,-11,-97,10,4,'#a7f4ff');box(c,3,-97,10,4,'#a7f4ff');box(c,-7,-87,15,3,'#d6e3df');box(c,-16,-103,5,6,'#d0e0dd');
  path(c,[[-24,-78],[-35,-76],[-37,-57],[-29,-45],[-20,-50]],'#7895a7');circle(c,-28,-54,6,'#293f54');box(c,-33,-75,11,4,'#bed7df');
  path(c,[[22,-77],[33,-73],[36,-56],[25,-52],[16,-64]],'#94afbd');circle(c,28,-61,6,'#314c63');
  path(c,[[28,-61],[54,-64],[70,-57],[70,-47],[53,-42],[29,-48]],'#3f5f75');box(c,45,-58,30,9,'#a0c0ca');box(c,59,-57,23,6,'#69dfff');box(c,35,-54,14,3,'#ffe1a0');
  box(c,-14,-44,31,7,'#293f54');box(c,-9,-44,6,6,'#b8cbd2');box(c,7,-44,6,6,'#b8cbd2');
 }else if(enemy){
  const dark=id==='scout'?'#6c354a':heavy?'#424b60':'#526474',light=id==='scout'?'#a95b65':heavy?'#9da8b6':'#b6c2c8';
  limb(c,[-9,-39],[-10+stride*.8,-21],[-12+stride,-4],[dark,'#5d7083',light],heavy?12:8);limb(c,[9,-39],[10-stride*.8,-21],[12-stride,-4],[light,dark,'#d4e2e7'],heavy?12:8);
  path(c,[[-18,-74],[15,-75],[heavy?28:21,-60],[16,-38],[-16,-38],[-22,-57]],dark);path(c,[[-13,-69],[12,-69],[15,-48],[-13,-45]],light);box(c,-12,-64,26,6,'#243444');box(c,-4,-62,9,8,'#f56a77');
  path(c,[[-10,-94],[11,-94],[17,-85],[11,-74],[-11,-74],[-16,-84]],light);path(c,[[-12,-87],[13,-88],[12,-81],[-12,-81]],'#25303e');box(c,-10,-86,8,3,'#ff566a');box(c,4,-86,8,3,'#ff566a');box(c,-5,-77,12,2,'#354455');
  if(heavy){path(c,[[-22,-75],[-34,-72],[-33,-51],[-20,-47]],'#7c8b9b');path(c,[[19,-75],[31,-70],[33,-50],[19,-49]],'#8d9dab');box(c,-29,-69,6,13,'#d6b26f');box(c,22,-68,6,12,'#d6b26f');}
  else{segment(c,-19,-66,-24,-48,dark,10);segment(c,19,-66,27,-51,light,9);}
  path(c,[[19,-55],[45,-57],[58,-51],[59,-44],[29,-42],[18,-47]],'#26374b');box(c,40,-54,28,5,'#a6afb4');box(c,48,-58,8,3,'#e4777d');box(c,-16,-40,32,6,'#1d2d3e');
 }else{
  const nia=id==='nia',jacket=nia?'#3d9c9b':'#bb7842',lit=nia?'#7ccebc':'#e4ad68',skin='#b77b5b';
  limb(c,[-8,-40],[-10+stride*.7,-22],[-12+stride,-4],['#253c52','#315167','#68899b']);limb(c,[9,-40],[11-stride*.7,-22],[11-stride,-4],['#365268','#213647','#9eb1b8']);
  path(c,[[-16,-76],[-4,-80],[13,-76],[23,-65],[17,-43],[-15,-40],[-22,-60]],jacket);path(c,[[-14,-72],[-6,-77],[-7,-43],[-17,-44]],lit);path(c,[[1,-74],[13,-72],[15,-49],[1,-47]],'#634a3d');box(c,-4,-69,3,23,'#e2bf8f');box(c,7,-65,9,10,'#b79264');box(c,7,-63,8,2,'#f1ca8c');
  path(c,[[-9,-98],[8,-99],[15,-90],[12,-78],[4,-74],[-10,-80],[-13,-88]],skin);path(c,[[7,-96],[13,-90],[11,-80],[4,-78],[2,-88]],'#e4ac81',null);box(c,10,-88,5,5,'#d6a17a');box(c,6,-92,6,2,'#192430');box(c,-8,-91,3,3,'#182431');box(c,5,-81,7,2,'#683f3b');
  path(c,[[-12,-97],[-4,-104],[10,-101],[14,-96],[10,-93],[2,-95],[-7,-89],[-13,-90]],'#242532');box(c,-9,-101,13,3,nia?'#3d6f77':'#5c4145');
  if(nia){segment(c,-9,-95,-15,-75,'#202a36',6);circle(c,-16,-72,4,'#4d9b94');segment(c,-9,-89,14,-89,'#6bd8df',2);box(c,-16,-81,4,8,'#aec9c4');}
  else{path(c,[[-12,-78],[12,-79],[16,-73],[-10,-70]],'#ce4e58');path(c,[[-14,-75],[-25,-71-stride*.2],[-31,-53],[-21,-57]],'#913847');box(c,-12,-75,15,2,'#f1837d');}
  segment(c,-16,-65,-22,-48,'#674b3c',11);segment(c,-17,-66,-23,-54,lit,7);circle(c,-23,-48,5,skin);
  segment(c,17,-65,29,-53,'#594137',12);segment(c,16,-65,28,-54,jacket,8);segment(c,28,-54,39,-55,skin,7);
  path(c,[[20,-59],[53,-61],[65,-56],[65,-50],[36,-49],[28,-44],[21,-47]],'#263442');box(c,38,-59,30,4,'#81949f');box(c,51,-57,25,3,'#c8d4d6');box(c,33,-64,12,4,'#36495e');box(c,39,-64,7,2,'#65cfe9');box(c,26,-51,5,9,'#5a4537');box(c,34,-55,8,5,skin);
  box(c,-17,-43,35,6,'#263540');box(c,-5,-43,9,6,'#d6c4a1');box(c,-15,-39,6,9,'#42505a');box(c,10,-39,7,9,'#31414d');
 }
 spriteCache.set(key,image);return image;
}
function drawActor(c,id,x,feet,scale=1,frame=0,pose='idle',facing=1,flash=false){const image=actorFrame(id,frame,pose);c.save();c.translate(Math.round(x),Math.round(feet));c.scale(facing*scale,scale);if(flash)c.globalAlpha=.45;c.drawImage(image,-57,-117);c.restore();}
export function portrait(canvas,id){const c=canvas.getContext('2d');canvas.width=160;canvas.height=160;const color=id==='mara'?'#e6b16f':id==='nia'?'#73d6bd':'#88e4ff';const bg=c.createLinearGradient(0,0,160,160);bg.addColorStop(0,'#24364a');bg.addColorStop(1,'#0b1422');c.fillStyle=bg;c.fillRect(0,0,160,160);for(let x=-100;x<200;x+=18)segment(c,x,0,x+160,160,'#c3dfff0b',1);c.imageSmoothingEnabled=false;drawActor(c,id,74,258,2.25,0,'idle');box(c,0,151,160,9,color);box(c,6,8,3,18,color);}
function drone(c,e){const x=e.x,y=e.y,t=e.clock;glow(c,x+24,y+15,42,'#fe758633');for(const side of [-1,1]){const sx=x+24+side*35;segment(c,x+24,y+15,sx,y+2,'#172435',10);segment(c,x+24,y+13,sx,y,'#9aaab5',5);box(c,sx-16,y-4,32,4,'#333f51');segment(c,sx-23,y-4,sx+23,y-4,'#c2d5dc',2);box(c,sx-9,y-1,18,7,'#5c7186');}path(c,[[x,y+7],[x+13,y],[x+38,y],[x+49,y+11],[x+44,y+29],[x+7,y+29]],e.hit?'#dce7ec':'#8295a4');path(c,[[x+7,y+11],[x+42,y+10],[x+38,y+24],[x+11,y+24]],'#233449');circle(c,x+25,y+16,7,'#ff677a');circle(c,x+25,y+15,3,'#ffe4d5');box(c,x+20,y+29,9,8,'#a4bbc6');}
function boss(c,e){const x=e.x,y=e.y,air=e.type==='aerial',warden=e.type==='warden',body=e.hit?'#e0f1ff':warden?'#6e6387':air?'#8eacc0':'#b69b62',edge=warden?'#d2b5ff':air?'#8fe5ff':'#ffe0a0';
 if(air){for(const s of [-1,1]){segment(c,x+58,y+25,x+58+s*67,y+5,'#263d53',14);segment(c,x+58,y+22,x+58+s*67,y,'#9eacbe',6);box(c,x+48+s*67,y-6,24,14,'#405b6f');segment(c,x+30+s*67,y-10,x+86+s*67,y-10,'#b2d5df',3);path(c,[[x+58+s*46,y+31],[x+58+s*70,y+35],[x+58+s*64,y+51],[x+58+s*43,y+43]],'#52687e');}path(c,[[x+24,y+3],[x+88,y+3],[x+106,y+23],[x+92,y+53],[x+59,y+67],[x+25,y+53],[x+11,y+22]],body);path(c,[[x+31,y+18],[x+84,y+18],[x+92,y+36],[x+58,y+52],[x+24,y+35]],'#18364c');circle(c,x+58,y+31,14,edge);circle(c,x+58,y+31,7,'#f1739c');for(const s of [-1,1])box(c,x+53+s*25,y+48,10,20,'#a8bec6');}
 else{const stride=Math.sin(e.clock*3)*6;for(const s of [-1,1]){limb(c,[x+48+s*23,y+81],[x+48+s*29,y+101],[x+48+s*30+stride*s,y+120],['#435165','#708294','#c1d0d5'],18);}path(c,[[x+16,y+30],[x+78,y+29],[x+91,y+51],[x+78,y+86],[x+17,y+85],[x+4,y+51]],body);path(c,[[x+22,y+39],[x+73,y+37],[x+78,y+63],[x+65,y+78],[x+28,y+76],[x+17,y+58]],'#28354b');circle(c,x+48,y+56,14,edge);circle(c,x+48,y+56,8,warden?'#fd799d':'#78daf6');path(c,[[x+22,y+3],[x+69,y],[x+82,y+15],[x+71,y+31],[x+23,y+31],[x+11,y+16]],body);box(c,x+23,y+10,47,8,'#263245');box(c,x+27,y+12,16,4,edge);box(c,x+51,y+12,16,4,edge);box(c,x+37,y+24,20,3,'#c5d0cc');for(const s of [-1,1]){path(c,[[x+48+s*38,y+34],[x+48+s*54,y+30],[x+48+s*64,y+68],[x+48+s*42,y+75]],body);circle(c,x+48+s*52,y+57,10,'#39485d');box(c,x+40+s*54,y+63,17,28,'#8d9eac');box(c,x+41+s*54,y+87,15,11,edge);}if(warden){path(c,[[x+13,y],[x+2,y-17],[x+29,y-3]],'#a294c0');path(c,[[x+73,y-2],[x+93,y-20],[x+84,y+6]],'#a294c0');glow(c,x+48,y+54,70,'#c48aff33');}}
}
export function createRenderer(canvas){const c=canvas.getContext('2d');
 function sky(g,reduced){const p=PALETTES[g.spec.theme],w=VIEW.width,h=VIEW.height,cam=g.camera,t=g.elapsed;const grad=c.createLinearGradient(0,0,0,438);grad.addColorStop(0,p.sky);grad.addColorStop(1,p.horizon);c.fillStyle=grad;c.fillRect(0,0,w,h);circle(c,w*.79-cam*.03,76,34,g.spec.theme==='rail'?'#ccb78b':'#91a7c1');glow(c,w*.79-cam*.03,76,90,p.light+'12');
 for(let layer=0;layer<3;layer++){const factor=[.1,.24,.47][layer],base=[330,383,432][layer],step=[155,220,360][layer];for(let i=-1;i<42;i++){const x=i*step-cam*factor;if(x>w+step||x+step<0)continue;const bH=110+(i*67+layer*39+400)%190,bW=step*.8;colorBlock(x,base-bH,bW,bH,layer===0?p.far:layer===1?p.mid:p.far);
 const roof=base-bH;if(layer<2){box(c,x+9,roof-8,bW-18,6,layer===0?'#233247':p.metal);for(let row=0;row<Math.floor(bH/21);row++)for(let col=0;col<Math.floor(bW/16);col++){const lit=((i+3)*7+row*3+col*5)%11<3;box(c,x+8+col*16,roof+13+row*21,5,8,lit?p.light+'66':'#0e192b55');}if(i%3===0){segment(c,x+bW*.6,roof,x+bW*.6,roof-37,p.metal,2);box(c,x+bW*.6-2,roof-40,4,4,p.warm);}}else{for(let j=0;j<5;j++)box(c,x+15+j*40,base-65,25,47,'#142235');segment(c,x,base-88,x+bW,base-88,p.metal,4);}}
 }
 // Wide silhouettes make the five missions visually distinct.
 const offset=cam*.52;
 for(let i=0;i<18;i++){const x=i*420-offset;if(x>w+400||x+400<0)continue;
 if(g.spec.theme==='city'){box(c,x+40,260,120,61,'#111b2c');box(c,x+44,264,112,53,'#a3436825');label(c,i%2?'STAY HUMAN':'MERIDIAN',x+100,291,i%2?'#8bcbe0':'#ec98ad',13,'center');segment(c,x+55,321,x+55,400,'#405469',4);segment(c,x+145,321,x+145,400,'#405469',4);for(let j=0;j<4;j++)segment(c,x+j*100,150,x+130+j*100,167,'#68798a44',1);}
 if(g.spec.theme==='rail'){box(c,x,339,337,90,'#2f4544');box(c,x+5,335,327,7,'#81958c');for(let j=0;j<6;j++){box(c,x+15+j*52,351,37,32,'#0f252a');box(c,x+17+j*52,352,34,3,'#b5c5a7');}for(let j=0;j<2;j++)circle(c,x+74+j*196,429,20,'#101c22');box(c,x+127,350,72,77,'#4c615a');segment(c,x+129,351,x+129,425,'#9da992',2);label(c,'MERIDIAN FREIGHT',x+167,416,'#c8b782',12,'center');box(c,x+60,167,12,172,'#293c40');box(c,x+65,171,306,9,'#63706a');segment(c,x+80,180,x+205,310,'#536762',2);}
 if(g.spec.theme==='foundry'){box(c,x+40,212,154,220,'#2f252c');box(c,x+47,220,140,205,'#5a3430');for(let j=0;j<4;j++)box(c,x+50,230+j*49,134,5,'#ad7251');box(c,x+78,309,80,112,'#ff8c3b');glow(c,x+118,365,120,'#ff823a44');box(c,x+82,313,72,103,'#ffe29b');for(let j=0;j<4;j++)box(c,x+85,327+j*20,66,8,'#ffb65c');box(c,x+83,151,21,64,'#372e35');box(c,x+151,177,20,37,'#493b3f');segment(c,x+210,272,x+360,272,'#a28366',16);segment(c,x+210,272,x+360,272,'#49434b',7);}
 if(g.spec.theme==='sky'){const ax=x+160;segment(c,ax,147,ax,425,'#5e7390',7);segment(c,ax-60,419,ax,147,'#45546c',6);segment(c,ax+60,419,ax,147,'#45546c',6);for(let j=0;j<7;j++){segment(c,ax-55+j*6,397-j*33,ax+55-j*6,367-j*33,'#62718d',2);}circle(c,ax,142,6,'#ee9bba');segment(c,ax-69,205,ax+69,205,'#a2b2c2',4);segment(c,ax-42,178,ax+42,178,'#a2b2c2',3);c.save();c.globalAlpha=.08;path(c,[[ax,170],[ax-130,410],[ax+70,410]],p.light,null);c.restore();}
 if(g.spec.theme==='core'){for(let j=0;j<4;j++){box(c,x+20+j*85,205,65,225,'#151627');box(c,x+24+j*85,210,57,214,'#3e3756');for(let row=0;row<10;row++){box(c,x+28+j*85,220+row*19,48,11,'#151b30');box(c,x+31+j*85,223+row*19,3,3,(j+row)%3?'#8b6cbb':'#b8ebff');segment(c,x+41+j*85,223+row*19,x+69+j*85,223+row*19,'#62587d',1);}}}}
 const mist=c.createLinearGradient(0,260,0,438);mist.addColorStop(0,p.light+'00');mist.addColorStop(1,p.light+'16');c.fillStyle=mist;c.fillRect(0,260,w,178);
 if(!reduced&&g.spec.theme==='city'){for(let i=0;i<90;i++){const x=((i*103-t*35-cam*.2)%(w+40)+(w+40))%(w+40),y=(i*43+t*240)%438;segment(c,x,y,x-3,y+12,'#a0cfe32b');}}
 if(!reduced&&g.spec.theme==='foundry'){for(let i=0;i<30;i++){const x=(i*113+t*11)%(w+40),y=438-(i*19+t*45)%270;box(c,x,y,2,3,'#ffca8e80');}}
 function colorBlock(x,y,bw,bh,color){box(c,x,y,bw,bh,color);}
 }
 function terrain(g){const p=PALETTES[g.spec.theme];box(c,0,438,g.world,102,p.ground);box(c,0,438,g.world,5,p.metal);box(c,0,443,g.world,8,'#111925');for(let x=0;x<g.world;x+=65){box(c,x+3,453,58,20,'#ffffff06');segment(c,x+4,480,x+61,480,'#070e1c',2);box(c,x+6,456,3,3,'#91afbc55');box(c,x+56,456,3,3,'#91afbc55');box(c,x+4,495,57,23,'#0a162822');}for(let x=100;x<g.world;x+=390){box(c,x,439,110,5,p.light+'44');segment(c,x+20,483,x+110,493,p.metal+'66',2);}
 for(const b of g.platforms){box(c,b.x,b.y,b.w,18,p.metal);box(c,b.x,b.y,b.w,3,p.light);box(c,b.x+4,b.y+7,b.w-8,7,'#172434');for(let x=b.x+10;x<b.x+b.w-6;x+=27){box(c,x,b.y+8,3,3,'#b4c5c4');segment(c,x,b.y+17,x+20,438,'#1c2c3b',5);}for(let x=b.x+10;x<b.x+b.w;x+=36)segment(c,x,b.y+3,x+7,b.y+7,p.warm+'aa',3);}
 for(const h of g.hazards){box(c,h.x,433,h.w,8,'#543a37');for(let x=h.x+3;x<h.x+h.w;x+=12)box(c,x,434,6,5,h.active?'#ffc17a':'#805f4c');if(h.active){glow(c,h.x+h.w/2,425,h.w*.65,'#ff823533');for(let x=h.x+9;x<h.x+h.w-6;x+=18){const ht=18+Math.sin(g.elapsed*10+x)*7;path(c,[[x-5,435],[x-2,415-ht],[x+4,427-ht/2],[x+7,409-ht],[x+10,435]],'#ff9b5377',null);}}}
 }
 function relay(g,r){const p=PALETTES[g.spec.theme],active=r.hp>0,x=r.x,y=r.y;box(c,x-10,432,68,6,'#657a88');path(c,[[x+4,y],[x+37,y],[x+48,y+18],[x+44,y+114],[x,y+114],[x-4,y+18]],active?'#647585':'#354455');box(c,x+6,y+9,32,90,'#142437');box(c,x+12,y+17,21,63,active?'#a63854':'#284e5d');for(let row=0;row<5;row++)box(c,x+15,y+20+row*11,15,5,active?'#ff7c91':'#72c9d8');box(c,x-7,y+36,60,8,'#8ea1a7');box(c,x-5,y+40,56,3,'#3a5061');for(const s of [0,1]){box(c,x+3+s*32,y+103,9,12,'#b9b29a');box(c,x+5+s*32,y+105,4,4,'#293744');}segment(c,x+22,y,x+22,y-21,'#b0b7b6',2);circle(c,x+22,y-24,4,active?'#ff6c85':'#8de6f1');if(active)glow(c,x+22,y+44,52,'#ff557720');label(c,active?g.spec.targetName.toUpperCase().slice(0,-1):'OFFLINE',x+22,y-39,active?'#ffa4b0':'#91e4ea',11,'center');if(active){box(c,x-3,y-14,52,4,'#101c2c');box(c,x-3,y-14,52*r.hp/r.maxHp,4,'#ff778d');}}
 function draw(g,{reduced=false,hitShake=0}={}){c.imageSmoothingEnabled=false;c.clearRect(0,0,VIEW.width,540);sky(g,reduced);c.save();if(hitShake&&!reduced)c.translate(Math.sin(g.elapsed*80)*hitShake,Math.cos(g.elapsed*93)*hitShake*.5);c.translate(-g.camera,0);terrain(g);g.relays.forEach(r=>relay(g,r));
 for(const npc of g.civilians){if(npc.rescued){label(c,'SAFE',npc.x+15,npc.y-20,'#9ce8c2',11,'center');continue;}drawActor(c,'nia',npc.x+15,438,.62,0,'idle',-1);const unlocked=g.relays[g.civilians.indexOf(npc)]?.hp<=0;if(!unlocked){box(c,npc.x-13,npc.y-17,55,81,'#ac75ff22');segment(c,npc.x-12,npc.y-17,npc.x-12,438,'#b69ce7',2);segment(c,npc.x+43,npc.y-17,npc.x+43,438,'#b69ce7',2);}label(c,npc.name.toUpperCase(),npc.x+15,npc.y-28,'#d4d9fa',11,'center');}
 for(const k of g.caches)if(!k.taken){glow(c,k.x+12,k.y+12,34,'#65ddff33');path(c,[[k.x+12,k.y],[k.x+24,k.y+12],[k.x+12,k.y+24],[k.x,k.y+12]],'#83ecf2');box(c,k.x+9,k.y+7,6,10,'#244f70');label(c,'DATA',k.x+12,k.y-10,'#bdeeff',10,'center');}
 for(const e of g.enemies){if(e.hp<=0){box(c,e.x-3,430,e.w+8,7,'#3d4754');box(c,e.x+4,427,9,4,'#6f7071');continue;}if(e.type==='drone')drone(c,e);else drawActor(c,e.type,e.x+e.w/2,e.y+e.h,e.type==='heavy'?.84:.76,Math.floor(e.clock*9)%8,'run',g.player.x<e.x?-1:1,!!e.hit);if(e.hp<e.maxHp){box(c,e.x,e.y-12,e.w,3,'#263246');box(c,e.x,e.y-12,e.w*e.hp/e.maxHp,3,'#ff8790');}}
 if(g.boss?.active&&g.boss.hp>0)boss(c,g.boss);
 const ready=objectives(g).ready&&(!g.boss||g.boss.hp<=0),exit=g.spec.exit+28;box(c,exit,328,7,110,ready?'#83e8ff':'#45556e');box(c,exit-9,432,26,6,'#a4b7bf');if(ready){glow(c,exit+3,373,70,'#70dfff33');for(let j=0;j<4;j++)segment(c,exit-17,350+j*20,exit+23,350+j*20,'#70dfff55',2);}label(c,ready?'EXTRACTION':'SEALED',exit+3,313,ready?'#b9f6ff':'#8c9aae',12,'center');
 for(const k of g.pickups){glow(c,k.x+13,k.y+13,27,'#78efba22');box(c,k.x,k.y,26,24,'#247565');box(c,k.x+2,k.y+2,22,20,'#77d3ad');box(c,k.x+10,k.y+5,6,15,'#e6fff2');box(c,k.x+5,k.y+10,16,5,'#e6fff2');}
 const player=g.player,frame=Math.floor(g.elapsed*13)%8,pose=!player.grounded?'jump':Math.abs(player.vx)>0?'run':player.cooldown>.05?'shoot':'idle';if(!(player.invulnerable>0&&Math.floor(player.invulnerable*17)%2===0)){c.save();c.fillStyle='#050c1b66';c.beginPath();c.ellipse(player.x+18,440,24,4,0,0,Math.PI*2);c.fill();drawActor(c,g.character,player.x+18,player.y+player.h,.79,frame,pose,player.facing);if(player.cooldown>g.hero.fireDelay*.66){const sx=player.x+18+player.facing*(g.character==='atlas'?59:55),sy=player.y+32;glow(c,sx,sy,30,g.hero.accent+'44');path(c,[[sx,sy-4],[sx+player.facing*18,sy-8],[sx+player.facing*10,sy],[sx+player.facing*20,sy+6],[sx,sy+5]],'#fff3ca',null);}if(player.dash>0){c.globalAlpha=.25;drawActor(c,g.character,player.x+18-player.facing*30,player.y+player.h,.79,frame,pose,player.facing);}c.restore();}
 for(const s of g.shots){segment(c,s.x-s.vx*.02,s.y-s.vy*.02,s.x,s.y,s.color,4);box(c,s.x,s.y,8,3,'#fff0d2');}for(const s of g.enemyShots){glow(c,s.x,s.y,12,s.color+'33');box(c,s.x,s.y,9,5,s.color);box(c,s.x+2,s.y+1,3,2,'#ffddbd');}for(const s of g.particles){c.globalAlpha=clamp(s.life*3,0,1);box(c,s.x,s.y,s.size,s.size,s.color);}c.globalAlpha=1;c.restore();
 // Fine scanlines unify the sprite and background palettes without hiding detail.
 c.fillStyle='#050b1817';for(let y=0;y<540;y+=4)c.fillRect(0,y,VIEW.width,1);
 const mapLeft=VIEW.width-220;box(c,mapLeft,515,196,3,'#d9edff33');for(const r of g.relays)box(c,mapLeft+r.x/g.world*196,511,4,10,r.hp>0?'#f98e99':'#8ce8ee');box(c,mapLeft+player.x/g.world*196,509,5,13,'#e6faff');
 if(g.boss?.active&&g.boss.hp>0){const bw=Math.min(390,VIEW.width-100),bx=(VIEW.width-bw)/2;box(c,bx-12,45,bw+24,48,'#0a1020cf');label(c,g.boss.name,VIEW.width/2,63,'#e7c4e7',12,'center');box(c,bx,74,bw,7,'#40314f');box(c,bx,74,bw*g.boss.hp/g.boss.maxHp,7,g.boss.phase2?'#b9a3ff':'#ee8a9a');}
 }
 return {draw};
}
