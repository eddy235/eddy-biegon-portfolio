import {CHARACTERS,LEVELS,objectives} from './game-levels.js';
export const VIEW={width:960,height:540,ground:438,world:3180};
export const platforms=LEVELS[0].platforms;
export const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createGame({mode='recruit',character='mara',level=0,score=0,random=Math.random}={}){
 const spec=LEVELS[clamp(Math.floor(Number(level)||0),0,LEVELS.length-1)],hero=CHARACTERS[character]||CHARACTERS.mara;
 const g={phase:'ready',mode,character:hero.id,hero,level:LEVELS.indexOf(spec),spec,world:spec.world,platforms:spec.platforms,elapsed:0,score,startScore:score,kills:0,camera:0,events:[],shots:[],enemyShots:[],particles:[],pickups:[],lastJump:false,lastDash:false};
 g.hazards=spec.hazards.map(h=>({...h,active:false}));
 const p=g.player={x:90,y:VIEW.ground-76,w:36,h:76,vx:0,vy:0,facing:1,hp:hero.hp,maxHp:hero.hp,grounded:true,coyote:.1,cooldown:0,dash:0,dashCooldown:0,invulnerable:0};
 g.relays=spec.targets.map((r,i)=>({x:r.x,y:VIEW.ground-122,w:48,h:122,hp:60+g.level*8,maxHp:60+g.level*8,index:i+1,hit:0}));
 g.civilians=spec.civilians.map(c=>({...c,y:VIEW.ground-64,w:30,h:64,rescued:false}));g.caches=spec.caches.map(c=>({...c,w:24,h:24,taken:false}));
 g.enemies=spec.enemies.map((e,i)=>{const drone=e.type==='drone',heavy=e.type==='heavy';const hp=drone?30:heavy?72:42;return {...e,y:drone?270:VIEW.ground-(heavy?78:70),w:drone?48:heavy?44:34,h:drone?36:heavy?78:70,hp,maxHp:hp,origin:e.x,clock:i*.6,cooldown:1.1+i*.17,hit:0,deadTime:0};});
 g.boss=spec.boss?{...spec.boss,y:spec.boss.type==='aerial'?245:VIEW.ground-124,w:spec.boss.type==='aerial'?116:96,h:spec.boss.type==='aerial'?65:124,maxHp:spec.boss.hp,cooldown:2,clock:0,hit:0,active:false,phase2:false}:null;
 const emit=(type,extra={})=>g.events.push({type,...extra});
 function sparks(x,y,color='#ffad63',count=12){for(let i=0;i<count;i++)g.particles.push({x,y,vx:(random()-.5)*280,vy:-random()*200,life:.3+random()*.45,color,size:2+random()*3});}
 function hurt(amount){if(p.invulnerable>0||g.phase!=='running')return;p.hp=Math.max(0,p.hp-amount);p.invulnerable=.8;emit('hurt');sparks(p.x+p.w/2,p.y+30,hero.accent,8);if(p.hp===0){g.phase='lost';emit('lost');}}
 function damage(t,amount){if(t.hp<=0)return;t.hp=Math.max(0,t.hp-amount);t.hit=.08;sparks(t.x+t.w/2,t.y+t.h*.4,'#ffd79b',4);emit('hit');if(t.hp>0)return;sparks(t.x+t.w/2,t.y+t.h*.5,'#ff6c3e',26);
  if('index' in t){g.score+=400;p.hp=Math.min(p.maxHp,p.hp+22);g.enemyShots=[];emit('relay',{index:t.index,text:`NIA: ${spec.targetName.slice(0,-1)} ${t.index} offline. Armour topped up.`});}
  else{g.score+=t===g.boss?1500:t.type==='heavy'?180:100;g.kills++;t.deadTime=g.elapsed;emit('destroy');if(t===g.boss){g.pickups.push({x:t.x,y:VIEW.ground-26,w:26,h:26,type:'repair'});emit('message',{text:`NIA: ${t.name} is down. Head to the extraction beacon.`});}else if(random()<.5)g.pickups.push({x:t.x,y:VIEW.ground-26,w:26,h:26,type:'repair'});}
 }
 function nearest(){const x=p.x+p.w/2,y=p.y+32;return [...g.enemies,...g.relays,...(g.boss?.active?[g.boss]:[])].filter(e=>e.hp>0&&(e.x+e.w/2-x)*p.facing>-8&&Math.abs(e.x-x)<650&&Math.abs(e.y+e.h/2-y)<235).sort((a,b)=>Math.hypot(a.x-x,a.y+a.h/2-y)-Math.hypot(b.x-x,b.y+b.h/2-y))[0];}
 g.fire=(aim=null)=>{if(g.phase!=='running'||p.cooldown>0)return false;const x=p.x+p.w/2,y=p.y+32,t=aim||nearest();let dx=p.facing,dy=0;if(t){const tx=aim?t.x:t.x+t.w/2,ty=aim?t.y:t.y+t.h/2,len=Math.hypot(tx-x,ty-y)||1;dx=(tx-x)/len;dy=(ty-y)/len;if(Math.abs(dx)>.15)p.facing=dx>0?1:-1;}g.shots.push({x:x+dx*28,y:y+dy*28,w:14,h:6,vx:dx*850,vy:dy*850,life:1.05,damage:hero.damage*(1+g.level*.08),color:hero.accent});p.cooldown=hero.fireDelay;emit('fire');return true;};
 g.start=()=>{if(g.phase==='ready'){g.phase='running';emit('message',{text:spec.radio});}};
 g.pause=()=>{if(g.phase==='running')g.phase='paused';else if(g.phase==='paused')g.phase='running';};
 g.step=(seconds,input={})=>{if(g.phase!=='running')return;const dt=clamp(seconds,0,.034);g.elapsed+=dt;const prevBottom=p.y+p.h;
 p.cooldown=Math.max(0,p.cooldown-dt);p.dashCooldown=Math.max(0,p.dashCooldown-dt);p.invulnerable=Math.max(0,p.invulnerable-dt);p.dash=Math.max(0,p.dash-dt);p.coyote=p.grounded?.1:Math.max(0,p.coyote-dt);
 const axis=(input.right?1:0)-(input.left?1:0);if(axis)p.facing=axis;if(input.dash&&!g.lastDash&&p.dashCooldown<=0){p.dash=.17;p.dashCooldown=hero.dashDelay;p.invulnerable=Math.max(p.invulnerable,.2);emit('dash');}g.lastDash=!!input.dash;
 if(input.jump&&!g.lastJump&&p.coyote>0){p.vy=-hero.jump;p.grounded=false;p.coyote=0;emit('jump');}g.lastJump=!!input.jump;
 p.vx=p.dash>0?p.facing*760:axis*hero.speed;p.x=clamp(p.x+p.vx*dt,0,spec.world-p.w);p.vy=Math.min(850,p.vy+1450*dt);p.y+=p.vy*dt;p.grounded=false;
 if(p.y+p.h>=VIEW.ground){p.y=VIEW.ground-p.h;p.vy=0;p.grounded=true;}
 for(const b of g.platforms)if(p.vy>=0&&prevBottom<=b.y+2&&p.y+p.h>=b.y&&p.x+p.w>b.x&&p.x<b.x+b.w){p.y=b.y-p.h;p.vy=0;p.grounded=true;}
 if(input.fire)g.fire(input.aim||null);
 for(const [i,c] of g.civilians.entries())if(!c.rescued&&g.relays[i]?.hp<=0&&Math.abs(p.x-c.x)<65){c.rescued=true;g.score+=300;p.hp=Math.min(p.maxHp,p.hp+15);emit('rescue',{text:`${c.name.toUpperCase()}: I'm with you. Thank you.`});}
 for(const c of g.caches)if(!c.taken&&overlap(p,c)){c.taken=true;g.score+=300;emit('data',{text:'NIA: Data key secured. Keep climbing.'});}
 const mission=objectives(g);
 if(g.boss&&!g.boss.active&&mission.ready){g.boss.active=true;emit('message',{text:`NIA: ${g.boss.name} is coming online. Keep moving and use your dash.`});}
 for(const e of [...g.enemies,...(g.boss?.active?[g.boss]:[])]){if(e.hp<=0)continue;e.hit=Math.max(0,e.hit-dt);e.clock+=dt;const dx=p.x-e.x;if(Math.abs(dx)>780)continue;
  if(e.type==='drone'){e.y=266+Math.sin(e.clock*2)*32;e.x=e.origin+Math.sin(e.clock*.7)*60;}
  else if(e.type==='aerial'){e.y=210+Math.sin(e.clock*1.6)*48;e.x=spec.boss.x+Math.sin(e.clock*.6)*85;}
  else{const isBoss=e===g.boss,stop=isBoss?250:e.type==='scout'?105:190;const speed=isBoss?38:e.type==='scout'?95:e.type==='heavy'?33:52;if(Math.abs(dx)>stop)e.x+=Math.sign(dx)*speed*dt;}
  if(e===g.boss&&!e.phase2&&e.hp<e.maxHp*.45){e.phase2=true;emit('message',{text:`${e.name}: OVERRIDE. ALL WEAPONS ACTIVE.`});sparks(e.x+e.w/2,e.y+40,'#c3a0ff',20);}
  e.cooldown-=dt;if(e.cooldown<=0&&Math.abs(dx)<720){const ex=e.x+e.w/2,ey=e.y+e.h*.4,speed=e===g.boss?e.phase2?270:225:190;const burst=e===g.boss?(e.phase2?[-.22,-.11,0,.11,.22]:[-.12,0,.12]):e.type==='heavy'?[-.05,.05]:[0];for(const a of burst){const angle=Math.atan2(p.y+32-ey,p.x+p.w/2-ex)+a;g.enemyShots.push({x:ex,y:ey,w:9,h:6,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:4,color:e.phase2?'#c7a4ff':'#ff6c71'});}e.cooldown=(e===g.boss?e.phase2?1.2:1.75:e.type==='scout'?1.8:2.2)*(mode==='recruit'?1.3:1);emit('enemy-fire');}
  if(overlap(p,e))hurt(mode==='recruit'?9:16);
 }
 for(const h of g.hazards){h.active=(g.elapsed+h.x/500)%h.period<1.25;if(h.active&&overlap(p,{x:h.x,y:VIEW.ground-30,w:h.w,h:35}))hurt(mode==='recruit'?8:14);}
 const targets=[...g.relays,...g.enemies,...(g.boss?.active?[g.boss]:[])];
 for(const s of g.shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;for(const t of targets)if(t.hp>0&&s.life>0&&overlap(s,t)){damage(t,s.damage);s.life=0;break;}}
 for(const s of g.enemyShots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;if(s.life>0&&overlap(s,p)){hurt(mode==='recruit'?6:11);s.life=0;}}
 g.shots=g.shots.filter(s=>s.life>0);g.enemyShots=g.enemyShots.filter(s=>s.life>0);
 for(const k of g.pickups)if(overlap(p,k)){p.hp=Math.min(p.maxHp,p.hp+28);k.taken=true;emit('repair');}g.pickups=g.pickups.filter(k=>!k.taken);
 for(const s of g.particles){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=420*dt;s.life-=dt;}g.particles=g.particles.filter(s=>s.life>0);
 g.camera=clamp(p.x-VIEW.width*.3,0,Math.max(0,spec.world-VIEW.width));
 if(objectives(g).ready&&(!g.boss||g.boss.hp<=0)&&p.x>spec.exit&&g.phase==='running'){g.phase='won';g.score+=700+Math.max(0,Math.floor(180-g.elapsed))*2;emit('won');}
 };
 return g;
}
