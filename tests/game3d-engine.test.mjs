import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame3D,missionProgress,segmentHit,overlaps} from '../game3d-engine.js';
const tick=(g,n=1,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input);};
const fresh=(opts={})=>{const g=createGame3D({random:()=>.2,...opts});g.start();return g;};
const empty=opts=>{const g=fresh(opts);g.enemies=[];return g;};
test('real depth movement, normalized diagonal speed and camera-relative controls',()=>{
 const g=empty();tick(g,30,{forward:true});assert.ok(Math.abs(g.player.x-7.75)<.01);assert.equal(g.player.z,0);
 const d=empty();tick(d,30,{forward:true,right:true});assert.ok(Math.abs(Math.hypot(d.player.x-3,d.player.z)-4.75)<.01);
 const r=empty();r.yaw=Math.PI/2;tick(r,30,{forward:true});assert.ok(Math.abs(r.player.x-3)<.01);assert.ok(r.player.z>4.7);
});
test('pause freezes 3D simulation and resumes from the same position',()=>{const g=fresh();tick(g,20,{forward:true});g.pause();const snapshot=[g.player.x,g.player.y,g.player.z,g.elapsed];tick(g,30,{forward:true,jump:true,fire:true});assert.deepEqual([g.player.x,g.player.y,g.player.z,g.elapsed],snapshot);g.pause();tick(g,2,{right:true});assert.ok(g.player.z>0);});
test('both characters can jump onto a raised data platform',()=>{for(const character of ['mara','atlas']){const g=empty({level:3,character}),b=g.platforms[0];g.player.x=b.x;tick(g,1,{jump:true,right:true});tick(g,24,{right:true});tick(g,45);assert.equal(g.player.y,b.h);assert.equal(g.player.grounded,true);}});
test('ground-level platform sides are solid in both horizontal axes',()=>{const g=empty(),b=g.platforms[0];g.player.x=b.x;tick(g,60,{right:true});assert.ok(g.player.z<=b.z-b.d/2-g.player.d/2);assert.equal(g.player.y,0);});
test('swept 3D collision hits thin targets and rejects a separate depth lane',()=>{const b={x:3,y:1,z:2,w:.2,h:1,d:.2};assert.notEqual(segmentHit({x:0,y:1.5,z:2},{x:8,y:1.5,z:2},b),null);assert.equal(segmentHit({x:0,y:1.5,z:0},{x:8,y:1.5,z:0},b),null);assert.equal(overlaps({...b,z:0},b),false);});
test('fire hits actual 3D targets and armour restoration respects hero maximum',()=>{for(const character of ['mara','atlas']){const g=empty({character}),r=g.relays[0];g.player.x=r.x-8;g.player.hp=g.player.maxHp-5;tick(g,100,{fire:true,aim:{x:r.x,y:1.8,z:r.z}});assert.equal(r.hp,0);assert.equal(g.player.hp,g.player.maxHp);assert.equal(g.score,400);}});
test('cover stops bullets before they hit the player',()=>{const g=empty(),b=g.cover[0];g.player.x=b.x;g.player.z=b.z+1.5;g.player.y=0;g.enemyShots=[{x:b.x,y:.6,z:b.z-1.5,vx:0,vy:0,vz:20,life:1}];tick(g,10);assert.equal(g.player.hp,100);assert.equal(g.enemyShots.length,0);});
test('rescue requires the matching lock and physical proximity in depth',()=>{const g=empty({level:1}),n=g.civilians[0];g.player.x=n.x;g.player.z=n.z;tick(g);assert.equal(n.rescued,false);g.relays[0].hp=0;g.player.z=-n.z;tick(g);assert.equal(n.rescued,false);g.player.z=n.z;tick(g);assert.equal(n.rescued,true);});
test('cache collection requires height and bosses stay locked until all objectives',()=>{const g=empty({level:3}),k=g.caches[0];g.player.x=k.x;g.player.z=k.z;tick(g);assert.equal(k.taken,false);g.player.y=1.35;tick(g);assert.equal(k.taken,true);g.relays.forEach(r=>r.hp=0);tick(g);assert.equal(g.boss.active,false);g.caches.forEach(k=>k.taken=true);tick(g);assert.equal(g.boss.active,true);});
test('damage invulnerability, dash protection and fresh hazard state',()=>{const g=empty();const shot=()=>({x:g.player.x,y:1,z:g.player.z,vx:0,vy:0,vz:0,life:1});g.enemyShots=[shot(),shot()];tick(g);assert.equal(g.player.hp,94);tick(g,60);g.enemyShots=[shot()];tick(g,1,{dash:true});assert.equal(g.player.hp,94);const a=fresh({level:2}),b=fresh({level:2});a.hazards[0].active=true;assert.equal(b.hazards[0].active,false);});
// Walk, strafe, jump and aim using only the public input API. No teleporting or damage edits.
test('both heroes can complete all five 3D missions through normal combat and objective detours',()=>{
 for(const character of ['mara','atlas'])for(let level=0;level<5;level++){
  const g=fresh({character,level});
  for(let i=0;i<24000&&g.phase==='running';i++){
   const p=g.player;let target=g.nextObjective(),tx=target.x,tz=0;
   const enemy=[...g.enemies,...(g.boss?.active?[g.boss]:[])].filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<19).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
   let aim=enemy||(('hp' in target&&target.hp>0&&target.distance<22)?target:null),jump=false;
   if(enemy){tx=p.x;tz=p.z;}
   else if('hp' in target&&target.hp>0){tx=Math.max(3,target.x-10);}
   else if('rescued' in target){tz=target.z;}
   else if('taken' in target){if(Math.abs(p.x-target.x)<.3){tx=p.x;tz=target.z;jump=i%55===0;}}
   else tx=target.x+1;
   const dx=tx-p.x,dz=tz-p.z;
   g.step(1/60,{forward:dx>.15,backward:dx<-.15,right:dz>.15,left:dz<-.15,jump,fire:!!aim,aim:aim?{x:aim.x,y:aim.y+aim.h*.55,z:aim.z}:null});
  }
  assert.equal(g.phase,'won',`${character} mission ${level+1}: hp=${g.player.hp}, xyz=${g.player.x.toFixed(1)}/${g.player.y.toFixed(1)}/${g.player.z.toFixed(1)}, objective=${g.nextObjective().label}, progress=${JSON.stringify(missionProgress(g))}`);
 }
});
