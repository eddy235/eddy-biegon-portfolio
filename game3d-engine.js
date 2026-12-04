import {LEVELS,CHARACTERS} from './game-levels.js';
export const SCALE=30;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const distance=(a,b)=>Math.hypot(a.x-b.x,(a.y||0)-(b.y||0),(a.z||0)-(b.z||0));
export const overlaps=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.z-b.z)<(a.d+b.d)/2&&a.y<b.y+b.h&&a.y+a.h>b.y;
// Slab intersection avoids tunnelling through narrow 3D targets at low frame rates.
export function segmentHit(a,b,box,padding=0){let lo=0,hi=1;for(const axis of ['x','y','z']){const low=axis==='y'?box.y-padding:box[axis]-(axis==='x'?box.w:box.d)/2-padding,high=axis==='y'?box.y+box.h+padding:box[axis]+(axis==='x'?box.w:box.d)/2+padding,delta=b[axis]-a[axis];if(Math.abs(delta)<1e-8){if(a[axis]<low||a[axis]>high)return null;}else{let t0=(low-a[axis])/delta,t1=(high-a[axis])/delta;if(t0>t1)[t0,t1]=[t1,t0];lo=Math.max(lo,t0);hi=Math.min(hi,t1);if(lo>hi)return null;}}return lo;}
export function mission3D(level){const source=LEVELS[clamp(Math.floor(level)||0,0,4)];return {...source,length:source.world/SCALE,exitX:source.exit/SCALE,lane:8.8,
 platforms:source.platforms.map((b,i)=>({x:(b.x+b.w/2)/SCALE,y:0,z:i%2?-3.4:3.4,w:b.w/SCALE,d:3.2,h:1.05})),
 cover:[14,39,65,82].filter(x=>x<source.world/SCALE-6).map((x,i)=>({x,y:0,z:i%2?-5.6:5.6,w:2.5,d:1.3,h:1.0})),
 hazards:source.hazards.map(h=>({x:(h.x+h.w/2)/SCALE,y:0,z:0,w:h.w/SCALE,d:5.6,h:.5,period:h.period,active:false}))};}
export function missionProgress(g){const targets=g.relays.filter(r=>r.hp<=0).length,rescued=g.civilians.filter(c=>c.rescued).length,data=g.caches.filter(c=>c.taken).length;return {targets,rescued,data,ready:targets===g.relays.length&&rescued===g.civilians.length&&data===g.caches.length};}
export function createGame3D({level=0,character='mara',mode='recruit',score=0,random=Math.random}={}){
 const spec=mission3D(level),hero=CHARACTERS[character]||CHARACTERS.mara;
 const g={phase:'ready',level:LEVELS.findIndex(l=>l.id===spec.id),spec,hero,character:hero.id,mode,score,startScore:score,elapsed:0,yaw:0,events:[],shots:[],enemyShots:[],particles:[],pickups:[],platforms:spec.platforms,cover:spec.cover,hazards:spec.hazards,lastJump:false,lastDash:false};
 const p=g.player={x:3,y:0,z:0,w:.72,h:1.95,d:.72,vx:0,vy:0,vz:0,face:0,hp:hero.hp,maxHp:hero.hp,grounded:true,coyote:.1,cooldown:0,dash:0,dashCooldown:0,invulnerable:0};
 g.relays=spec.targets.map((r,i)=>({x:r.x/SCALE,y:0,z:i%2?4.2:-4.2,w:1.2,h:3.25,d:1.2,hp:60+g.level*8,maxHp:60+g.level*8,index:i+1,hit:0}));
 g.civilians=spec.civilians.map((n,i)=>({...n,x:n.x/SCALE,y:0,z:i%2?3.4:-3.4,w:.65,h:1.75,d:.65,rescued:false}));
 g.caches=spec.caches.map((k,i)=>({...k,x:k.x/SCALE,y:1.3,z:i%2?-3.4:3.4,w:.6,h:.6,d:.6,taken:false}));
 g.enemies=spec.enemies.map((e,i)=>{const drone=e.type==='drone',heavy=e.type==='heavy',hp=drone?30:heavy?72:42;return {...e,x:e.x/SCALE,y:drone?3.1:0,z:[2.3,-2.8,0,5,-5,1.2][i%6],w:drone?1.3:heavy?1.1:.8,h:drone?.7:heavy?2.2:1.85,d:drone?1.0:.8,origin:e.x/SCALE,clock:i*.6,cooldown:1+i*.17,hp,maxHp:hp,hit:0,face:Math.PI};});
 g.boss=spec.boss?{...spec.boss,x:spec.boss.x/SCALE,y:spec.boss.type==='aerial'?4:0,z:0,w:spec.boss.type==='aerial'?3.3:2.4,h:spec.boss.type==='aerial'?1.3:3.6,d:2.2,maxHp:spec.boss.hp,cooldown:2,clock:0,hit:0,active:false,phase2:false,face:Math.PI}:null;
 const emit=(type,extra={})=>g.events.push({type,...extra});
 function sparks(x,y,z,color='#ffb56d',count=12){for(let i=0;i<count;i++)g.particles.push({x,y,z,vx:(random()-.5)*6,vy:random()*5,vz:(random()-.5)*6,life:.25+random()*.5,color,size:.04+random()*.08});}
 function hurt(amount){if(p.invulnerable>0||g.phase!=='running')return;p.hp=Math.max(0,p.hp-amount);p.invulnerable=.8;emit('hurt');sparks(p.x,p.y+1,p.z,hero.accent,8);if(p.hp===0){g.phase='lost';emit('lost');}}
 function damage(t,amount){if(t.hp<=0)return;t.hp=Math.max(0,t.hp-amount);t.hit=.1;sparks(t.x,t.y+t.h*.5,t.z,'#ffe4b0',4);emit('hit');if(t.hp>0)return;sparks(t.x,t.y+t.h*.5,t.z,'#ff704b',25);if('index' in t){g.score+=400;p.hp=Math.min(p.maxHp,p.hp+22);g.enemyShots=[];emit('relay',{text:`NIA: ${spec.targetName.slice(0,-1)} ${t.index} offline. Armour restored.`});}else{g.score+=t===g.boss?1500:t.type==='heavy'?180:100;emit('destroy');if(t===g.boss||random()<.5)g.pickups.push({x:t.x,y:0,z:t.z,w:.7,h:.7,d:.7,type:'repair'});if(t===g.boss)emit('message',{text:`NIA: ${t.name} is down. Follow the blue extraction beacon.`});}}
 function nearest(){const fx=Math.cos(p.face),fz=Math.sin(p.face);return [...g.relays,...g.enemies,...(g.boss?.active?[g.boss]:[])].filter(t=>t.hp>0&&Math.hypot(t.x-p.x,t.z-p.z)<24&&(t.x-p.x)*fx+(t.z-p.z)*fz>-1.5).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];}
 g.fire=(aim=null)=>{if(g.phase!=='running'||p.cooldown>0)return false;const origin={x:p.x,y:p.y+1.32,z:p.z},t=aim||nearest();let dx=Math.cos(p.face),dy=0,dz=Math.sin(p.face);if(t){const tx=t.x,ty=aim?t.y:t.y+t.h*.55,tz=t.z,len=Math.hypot(tx-origin.x,ty-origin.y,tz-origin.z)||1;dx=(tx-origin.x)/len;dy=(ty-origin.y)/len;dz=(tz-origin.z)/len;p.face=Math.atan2(dz,dx);}g.shots.push({x:origin.x+dx*.65,y:origin.y+dy*.65,z:origin.z+dz*.65,vx:dx*42,vy:dy*42,vz:dz*42,life:1.1,damage:hero.damage*(1+g.level*.08),color:hero.accent});p.cooldown=hero.fireDelay;emit('fire');return true;};
 g.start=()=>{if(g.phase==='ready'){g.phase='running';emit('message',{text:spec.radio});}};
 g.pause=()=>{if(g.phase==='running')g.phase='paused';else if(g.phase==='paused')g.phase='running';};
 function slide(actor,axis,amount){if(!amount)return;actor[axis]+=amount;for(const b of [...g.platforms,...g.cover])if(overlaps(actor,b)&&actor.y<b.h-.06){const size=axis==='x'?'w':'d';actor[axis]=b[axis]-Math.sign(amount)*(b[size]+actor[size])/2-Math.sign(amount)*.002;}}
 g.step=(seconds,input={})=>{if(g.phase!=='running')return;const dt=clamp(seconds,0,.034);g.elapsed+=dt;const oldY=p.y;
 p.cooldown=Math.max(0,p.cooldown-dt);p.dashCooldown=Math.max(0,p.dashCooldown-dt);p.invulnerable=Math.max(0,p.invulnerable-dt);p.dash=Math.max(0,p.dash-dt);p.coyote=p.grounded?.1:Math.max(0,p.coyote-dt);
 g.yaw+=((input.orbitRight?1:0)-(input.orbitLeft?1:0))*dt*1.25;
 let forward=(input.forward?1:0)-(input.backward?1:0),strafe=(input.right?1:0)-(input.left?1:0),norm=Math.hypot(forward,strafe)||1;forward/=norm;strafe/=norm;
 let mx=Math.cos(g.yaw)*forward-Math.sin(g.yaw)*strafe,mz=Math.sin(g.yaw)*forward+Math.cos(g.yaw)*strafe;if(mx||mz)p.face=Math.atan2(mz,mx);
 if(input.dash&&!g.lastDash&&p.dashCooldown<=0){p.dash=.18;p.dashCooldown=hero.dashDelay;p.invulnerable=Math.max(p.invulnerable,.23);emit('dash');}g.lastDash=!!input.dash;
 if(input.jump&&!g.lastJump&&p.coyote>0){p.vy=hero.id==='mara'?8.6:8.2;p.grounded=false;p.coyote=0;emit('jump');}g.lastJump=!!input.jump;
 const speed=hero.speed/SCALE;p.vx=p.dash>0?Math.cos(p.face)*25:mx*speed;p.vz=p.dash>0?Math.sin(p.face)*25:mz*speed;
 slide(p,'x',p.vx*dt);slide(p,'z',p.vz*dt);p.x=clamp(p.x,.4,spec.length-.4);p.z=clamp(p.z,-spec.lane+.4,spec.lane-.4);p.vy=Math.max(-22,p.vy-22*dt);p.y+=p.vy*dt;p.grounded=false;
 if(p.y<=0){p.y=0;p.vy=0;p.grounded=true;}
 for(const b of [...g.platforms,...g.cover])if(p.vy<=0&&oldY>=b.h-.04&&p.y<=b.h&&Math.abs(p.x-b.x)<(p.w+b.w)/2&&Math.abs(p.z-b.z)<(p.d+b.d)/2){p.y=b.h;p.vy=0;p.grounded=true;}
 if(input.fire)g.fire(input.aim||null);
 for(const [i,n] of g.civilians.entries())if(!n.rescued&&g.relays[i]?.hp<=0&&Math.hypot(p.x-n.x,p.z-n.z)<1.8){n.rescued=true;g.score+=300;p.hp=Math.min(p.maxHp,p.hp+15);emit('rescue',{text:`${n.name.toUpperCase()}: I'm safe. Thank you.`});}
 for(const k of g.caches)if(!k.taken&&p.y>=k.y-.35&&overlaps(p,k)){k.taken=true;g.score+=300;emit('data',{text:'NIA: Data key recovered. Follow the next beacon.'});}
 if(g.boss&&!g.boss.active&&missionProgress(g).ready){g.boss.active=true;emit('message',{text:`NIA: ${g.boss.name} is active. Strafe, fire and keep moving.`});}
 for(const e of [...g.enemies,...(g.boss?.active?[g.boss]:[])]){if(e.hp<=0)continue;e.clock+=dt;e.hit=Math.max(0,e.hit-dt);const dx=p.x-e.x,dz=p.z-e.z,dist=Math.hypot(dx,dz);if(dist>27)continue;e.face=Math.atan2(dz,dx);
 if(e.type==='drone'){e.y=3.1+Math.sin(e.clock*2)*.6;e.z+=Math.sin(e.clock*1.2)*dt*.7;}
 else if(e.type==='aerial'){e.y=4+Math.sin(e.clock*1.3)*.9;e.z=Math.sin(e.clock*.8)*3;e.x=spec.boss.x/SCALE+Math.sin(e.clock*.5)*2;}
 else if(dist>(e===g.boss?8:e.type==='scout'?3.2:6)){const s=e===g.boss?1.25:e.type==='scout'?2.4:e.type==='heavy'?1.0:1.6;slide(e,'x',dx/(dist||1)*s*dt);slide(e,'z',dz/(dist||1)*s*dt);}
 if(e===g.boss&&!e.phase2&&e.hp<e.maxHp*.45){e.phase2=true;emit('message',{text:`${e.name}: ALL WEAPONS ACTIVE.`});}
 e.cooldown-=dt;if(e.cooldown<=0&&dist<25){const ex=e.x,ey=e.y+e.h*.55,ez=e.z,dy=p.y+1.15-ey,len=Math.hypot(p.x-ex,dy,p.z-ez)||1,base=Math.atan2(p.z-ez,p.x-ex),v=e===g.boss?e.phase2?10:8:7;for(const angle of e===g.boss?(e.phase2?[-.22,-.11,0,.11,.22]:[-.12,0,.12]):e.type==='heavy'?[-.06,.06]:[0]){const horizontal=Math.hypot(p.x-ex,p.z-ez)/len;g.enemyShots.push({x:ex,y:ey,z:ez,vx:Math.cos(base+angle)*v*horizontal,vy:dy/len*v,vz:Math.sin(base+angle)*v*horizontal,life:4,color:e.phase2?'#ba8fff':'#ff626f'});}e.cooldown=(e===g.boss?e.phase2?1.2:1.75:2.2)*(mode==='recruit'?1.3:1);emit('enemy-fire');}
 if(overlaps(p,e))hurt(mode==='recruit'?9:16);
 }
 for(const h of g.hazards){h.active=(g.elapsed+h.x/16)%h.period<1.25;if(h.active&&overlaps(p,h))hurt(mode==='recruit'?8:14);}
 const targets=[...g.relays,...g.enemies,...(g.boss?.active?[g.boss]:[])];
 for(const shot of g.shots){const a={x:shot.x,y:shot.y,z:shot.z};shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.z+=shot.vz*dt;shot.life-=dt;let first=null,best=2;for(const t of targets)if(t.hp>0){const hit=segmentHit(a,shot,t,.06);if(hit!==null&&hit<best){best=hit;first=t;}}for(const b of [...g.platforms,...g.cover]){const hit=segmentHit(a,shot,b,.03);if(hit!==null&&hit<best){best=hit;first=null;}}if(best<=1){if(first)damage(first,shot.damage);shot.life=0;}}
 for(const shot of g.enemyShots){const a={x:shot.x,y:shot.y,z:shot.z};shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.z+=shot.vz*dt;shot.life-=dt;let blocked=2;for(const b of [...g.platforms,...g.cover]){const hit=segmentHit(a,shot,b,.03);if(hit!==null)blocked=Math.min(blocked,hit);}const hit=segmentHit(a,shot,p,.06);if(hit!==null&&hit<=blocked){hurt(mode==='recruit'?6:11);shot.life=0;}else if(blocked<=1)shot.life=0;}
 g.shots=g.shots.filter(s=>s.life>0&&s.y>-.5);g.enemyShots=g.enemyShots.filter(s=>s.life>0&&s.y>-.5);
 for(const k of g.pickups)if(Math.hypot(p.x-k.x,p.z-k.z)<1&&p.y<1){p.hp=Math.min(p.maxHp,p.hp+28);k.taken=true;emit('repair');}g.pickups=g.pickups.filter(k=>!k.taken);
 for(const s of g.particles){s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.vy-=10*dt;s.life-=dt;}g.particles=g.particles.filter(s=>s.life>0);
 if(missionProgress(g).ready&&(!g.boss||g.boss.hp<=0)&&p.x>spec.exitX&&Math.abs(p.z)<5&&g.phase==='running'){g.phase='won';g.score+=700+Math.max(0,Math.floor(180-g.elapsed))*2;emit('won');}
 };
 g.nextObjective=()=>{let t=g.relays.find(r=>r.hp>0),name=spec.targetName.slice(0,-1);if(!t){t=g.civilians.find(n=>!n.rescued);name=t?.name||'';}if(!t){t=g.caches.find(k=>!k.taken);name='Data key';}if(!t&&g.boss&&g.boss.hp>0){t=g.boss;name=g.boss.name;}if(!t){t={x:spec.exitX,y:0,z:0};name='Extraction';}return {...t,label:name,distance:Math.hypot(t.x-p.x,t.z-p.z)};};
 return g;
}
