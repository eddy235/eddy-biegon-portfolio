// Deterministic simulation, separate from rendering and browser input.
export const VIEW = {width: 960, height: 540, ground: 438, world: 4240};
export const platforms = [
  {x:390,y:350,w:210,h:18},{x:1060,y:342,w:190,h:18},
  {x:1510,y:346,w:220,h:18},{x:1670,y:286,w:130,h:18},
  {x:2260,y:350,w:230,h:18},{x:2780,y:342,w:160,h:18},
  {x:3350,y:350,w:180,h:18}
];
export const overlap = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createGame({mode='recruit', random=Math.random}={}) {
  const g={phase:'ready',mode,elapsed:0,score:0,kills:0,camera:0,sector:1,events:[],shots:[],enemyShots:[],particles:[],pickups:[],lastJump:false,lastDash:false};
  g.player={x:90,y:VIEW.ground-58,w:30,h:58,vx:0,vy:0,facing:1,hp:100,grounded:true,coyote:.1,cooldown:0,dash:0,dashCooldown:0,invulnerable:0};
  g.relays=[920,2020,3020].map((x,i)=>({x,y:VIEW.ground-114,w:42,h:114,hp:60,maxHp:60,index:i+1}));
  g.enemies=[
    [530,'walker'],[750,'drone'],[1150,'walker'],[1400,'drone'],[1740,'walker'],
    [2150,'walker'],[2480,'drone'],[2700,'walker'],[3210,'drone'],[3420,'walker']
  ].map(([x,type],i)=>({x,y:type==='drone'?300:VIEW.ground-54,w:type==='drone'?44:32,h:type==='drone'?30:54,type,hp:type==='drone'?24:36,maxHp:type==='drone'?24:36,origin:x,clock:i*.7,cooldown:1+i*.19,hit:0}));
  g.boss={x:3720,y:VIEW.ground-100,w:76,h:100,type:'boss',hp:240,maxHp:240,cooldown:1.8,clock:0,hit:0,active:false};
  g.events.push({type:'message',text:'Destroy the three red relays. Keep moving.'});
  function emit(type,extra={}){g.events.push({type,...extra});}
  function sparks(x,y,color='#ff9d52',count=12){for(let i=0;i<count;i++)g.particles.push({x,y,vx:(random()-.5)*260,vy:-random()*190,life:.35+random()*.3,color});}
  function hurt(amount){const p=g.player;if(p.invulnerable>0||g.phase!=='running')return;p.hp=Math.max(0,p.hp-amount);p.invulnerable=.8;emit('hurt');sparks(p.x+p.w/2,p.y+20,'#70cfff',8);if(p.hp===0){g.phase='lost';emit('lost');}}
  function damage(target,amount){if(target.hp<=0)return;target.hp=Math.max(0,target.hp-amount);target.hit=.09;sparks(target.x+target.w/2,target.y+target.h/2,'#ff986a',5);emit('hit');if(target.hp>0)return;
    sparks(target.x+target.w/2,target.y+target.h/2,'#ff593f',22);
    if('index' in target){g.score+=400;g.player.hp=Math.min(100,g.player.hp+20);g.enemyShots=[];emit('relay',{index:target.index,text:`Relay ${target.index} offline. Armour restored.`});}
    else {g.score+=target.type==='boss'?1500:100;g.kills++;emit('destroy');if(target.type==='boss'){g.pickups.push({x:target.x,y:VIEW.ground-24,w:24,h:24,type:'repair'});emit('message',{text:'Heavy unit neutralised. Reach the extraction beacon.'});}else if(random()<.45)g.pickups.push({x:target.x,y:VIEW.ground-24,w:24,h:24,type:'repair'});}
  }
  function aimTarget(){const p=g.player;const source={x:p.x+p.w/2,y:p.y+24};return [...g.enemies,...g.relays,...(g.boss.active?[g.boss]:[])].filter(e=>e.hp>0&&(e.x+e.w/2-source.x)*p.facing>-10&&Math.abs(e.x-source.x)<620&&Math.abs(e.y+e.h/2-source.y)<200).sort((a,b)=>Math.hypot(a.x-source.x,a.y+a.h/2-source.y)-Math.hypot(b.x-source.x,b.y+b.h/2-source.y))[0];}
  g.fire=(aim=null)=>{const p=g.player;if(g.phase!=='running'||p.cooldown>0)return false;const x=p.x+p.w/2,y=p.y+24;const target=aim||aimTarget();let dx=p.facing,dy=0;if(target){const tx=aim?aim.x:target.x+target.w/2,ty=aim?aim.y:target.y+target.h/2;const length=Math.hypot(tx-x,ty-y)||1;dx=(tx-x)/length;dy=(ty-y)/length;if(Math.abs(dx)>.15)p.facing=dx>0?1:-1;}
    g.shots.push({x:x+dx*22,y:y+dy*22,w:12,h:5,vx:dx*820,vy:dy*820,life:1.05});p.cooldown=.15;emit('fire');return true;};
  g.start=()=>{if(g.phase==='ready')g.phase='running';};
  g.pause=()=>{if(g.phase==='running'){g.phase='paused';emit('pause');}else if(g.phase==='paused')g.phase='running';};
  g.step=(seconds,input={})=>{if(g.phase!=='running')return;let dt=clamp(seconds,0,.034);g.elapsed+=dt;const p=g.player;const previousBottom=p.y+p.h;g.sector=Math.min(3,Math.floor(p.x/1350)+1);
    p.cooldown=Math.max(0,p.cooldown-dt);p.dashCooldown=Math.max(0,p.dashCooldown-dt);p.invulnerable=Math.max(0,p.invulnerable-dt);p.dash=Math.max(0,p.dash-dt);p.coyote=p.grounded?.1:Math.max(0,p.coyote-dt);
    const axis=(input.right?1:0)-(input.left?1:0);if(axis)p.facing=axis;
    if(input.dash&&!g.lastDash&&p.dashCooldown<=0){p.dash=.16;p.dashCooldown=1.45;p.invulnerable=Math.max(p.invulnerable,.18);emit('dash');}g.lastDash=!!input.dash;
    if(input.jump&&!g.lastJump&&p.coyote>0){p.vy=-570;p.grounded=false;p.coyote=0;emit('jump');}g.lastJump=!!input.jump;
    p.vx=p.dash>0?p.facing*770:axis*260;p.x=clamp(p.x+p.vx*dt,0,VIEW.world-p.w);p.vy=Math.min(850,p.vy+1450*dt);p.y+=p.vy*dt;p.grounded=false;
    if(p.y+p.h>=VIEW.ground){p.y=VIEW.ground-p.h;p.vy=0;p.grounded=true;}
    for(const box of platforms)if(p.vy>=0&&previousBottom<=box.y+2&&p.y+p.h>=box.y&&p.x+p.w>box.x&&p.x<box.x+box.w){p.y=box.y-p.h;p.vy=0;p.grounded=true;}
    if(input.fire)g.fire(input.aim||null);
    const allRelaysDown=g.relays.every(r=>r.hp<=0);
    if(!g.boss.active&&allRelaysDown){g.boss.active=true;emit('message',{text:'All relays offline. Heavy unit ahead. Keep your distance.'});}
    for(const enemy of [...g.enemies,...(g.boss.active?[g.boss]:[])]){if(enemy.hp<=0)continue;enemy.hit=Math.max(0,(enemy.hit||0)-dt);const dx=p.x-enemy.x;enemy.clock+=dt;if(Math.abs(dx)>720)continue;
      if(enemy.type==='drone'){enemy.y=282+Math.sin(enemy.clock*2)*30;enemy.x=enemy.origin+Math.sin(enemy.clock*.7)*60;}
      else {const stop=enemy.type==='boss'?240:190;if(Math.abs(dx)>stop)enemy.x+=Math.sign(dx)*(enemy.type==='boss'?32:48)*dt;}
      enemy.cooldown-=dt;if(enemy.cooldown<=0&&Math.abs(dx)<650){const ex=enemy.x+enemy.w/2,ey=enemy.y+enemy.h*.42;const len=Math.hypot(p.x+p.w/2-ex,p.y+25-ey)||1;const speed=enemy.type==='boss'?240:190;const burst=enemy.type==='boss'?[-.12,0,.12]:[0];for(const angle of burst){const base=Math.atan2(p.y+25-ey,p.x+p.w/2-ex)+angle;g.enemyShots.push({x:ex,y:ey,w:9,h:6,vx:Math.cos(base)*speed,vy:Math.sin(base)*speed,life:3.8});}enemy.cooldown=(enemy.type==='boss'?1.5:2.15)*(mode==='recruit'?1.25:1);emit('enemy-fire');}
      if(overlap(p,enemy))hurt(mode==='recruit'?10:16);
    }
    const targets=[...g.relays,...g.enemies,...(g.boss.active?[g.boss]:[])];
    for(const shot of g.shots){shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.life-=dt;for(const target of targets){if(target.hp>0&&shot.life>0&&overlap(shot,target)){damage(target,12);shot.life=0;break;}}}
    for(const shot of g.enemyShots){shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;shot.life-=dt;if(shot.life>0&&overlap(shot,p)){hurt(mode==='recruit'?7:12);shot.life=0;}}
    g.shots=g.shots.filter(s=>s.life>0);g.enemyShots=g.enemyShots.filter(s=>s.life>0);
    for(const pickup of g.pickups){if(overlap(p,pickup)){p.hp=Math.min(100,p.hp+25);pickup.taken=true;emit('repair');}}g.pickups=g.pickups.filter(p=>!p.taken);
    for(const spark of g.particles){spark.x+=spark.vx*dt;spark.y+=spark.vy*dt;spark.vy+=400*dt;spark.life-=dt;}g.particles=g.particles.filter(s=>s.life>0);
    g.camera=clamp(p.x-VIEW.width*.32,0,VIEW.world-VIEW.width);
    if(allRelaysDown&&g.boss.hp<=0&&p.x>4050&&g.phase==='running'){g.phase='won';g.score+=1000+Math.max(0,Math.floor(300-g.elapsed))*2;emit('won');}
  };
  return g;
}
