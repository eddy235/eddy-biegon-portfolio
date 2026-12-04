import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,VIEW,overlap} from '../game-engine.js';
import {CHARACTERS,LEVELS,objectives,validateCheckpoint} from '../game-levels.js';
const tick=(g,n=1,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input);};
const fresh=(options={})=>{const g=createGame({random:()=>.2,...options});g.start();return g;};
test('five authored missions have different environments and objective combinations',()=>{assert.equal(LEVELS.length,5);assert.equal(new Set(LEVELS.map(l=>l.theme)).size,5);assert.ok(LEVELS[1].civilians.length);assert.ok(LEVELS[3].caches.length);assert.ok(LEVELS[2].hazards.length);assert.equal(LEVELS.filter(l=>l.boss).length,3);});
test('pause and ready freeze the simulation; resume preserves position and time',()=>{const g=createGame();tick(g,30,{right:true});assert.equal(g.player.x,90);g.start();tick(g,30,{right:true});const x=g.player.x,t=g.elapsed;g.pause();tick(g,60,{fire:true,right:true});assert.equal(g.player.x,x);assert.equal(g.elapsed,t);g.pause();tick(g,4,{right:true});assert.ok(g.player.x>x);});
test('characters have distinct armour, movement, fire rate and damage',()=>{const a=fresh({character:'atlas'}),m=fresh({character:'mara'});tick(a,30,{right:true,fire:true});tick(m,30,{right:true,fire:true});assert.ok(a.player.hp>m.player.hp);assert.ok(a.player.x<m.player.x);assert.ok(CHARACTERS.atlas.damage>CHARACTERS.mara.damage);assert.ok(CHARACTERS.atlas.fireDelay>CHARACTERS.mara.fireDelay);});
test('both characters can land on the first data-key platform',()=>{for(const character of ['mara','atlas']){const g=fresh({level:3,character});g.enemies=[];const b=g.platforms[0];g.player.x=b.x+30;tick(g,1,{jump:true});tick(g,65);assert.equal(g.player.y+g.player.h,b.y);}});
test('movement is bounded to each mission, not the original world width',()=>{for(let level=0;level<5;level++){const g=fresh({level});g.enemies=[];g.player.x=0;tick(g,5,{left:true});assert.equal(g.player.x,0);g.player.x=g.world-g.player.w;tick(g,5,{right:true});assert.equal(g.player.x,g.world-g.player.w);}});
test('auto-aim hits flying enemies, awards score and produces repair drops',()=>{const g=fresh();g.enemies=[{x:310,y:270,w:48,h:36,type:'drone',origin:310,clock:0,cooldown:99,hp:30,maxHp:30}];tick(g,100,{fire:true});assert.equal(g.enemies[0].hp,0);assert.equal(g.kills,1);assert.ok(g.score>=100);assert.equal(g.pickups.length,1);});
test('destroying devices heals only up to the selected hero maximum',()=>{for(const character of ['mara','atlas']){const g=fresh({character});g.enemies=[];g.player.x=690;g.player.hp=g.player.maxHp-5;tick(g,100,{fire:true});assert.equal(g.relays[0].hp,0);assert.equal(g.player.hp,g.player.maxHp);assert.equal(g.score,400);}});
test('rescuing each engineer requires its lock and proximity',()=>{const g=fresh({level:1});g.enemies=[];const c=g.civilians[0];g.player.x=c.x;tick(g);assert.equal(c.rescued,false);g.relays[0].hp=0;tick(g);assert.equal(c.rescued,true);assert.equal(objectives(g).rescued,1);assert.equal(objectives(g).ready,false);});
test('data keys require physical collection; they do not collect from the ground',()=>{const g=fresh({level:3});g.enemies=[];const k=g.caches[0];g.player.x=k.x;tick(g);assert.equal(k.taken,false);tick(g,1,{jump:true});tick(g,12);assert.equal(k.taken,true);});
test('uncompleted crew or data objectives keep bosses and extraction locked',()=>{for(const level of [1,3]){const g=fresh({level});g.enemies=[];g.relays.forEach(r=>r.hp=0);g.player.x=g.spec.exit+2;tick(g);assert.equal(g.boss.active,false);assert.equal(g.phase,'running');g.civilians.forEach(c=>c.rescued=true);g.caches.forEach(k=>k.taken=true);tick(g);assert.equal(g.boss.active,true);assert.equal(g.phase,'running');g.boss.hp=0;tick(g);assert.equal(g.phase,'won');}});
test('each mission can reach its correct exit, and scores completion once',()=>{for(let level=0;level<5;level++){const g=fresh({level,score:1200});g.enemies=[];g.relays.forEach(r=>r.hp=0);g.civilians.forEach(c=>c.rescued=true);g.caches.forEach(k=>k.taken=true);if(g.boss)g.boss.hp=0;g.player.x=g.spec.exit+2;tick(g);assert.equal(g.phase,'won');assert.ok(g.score>1200);const score=g.score;tick(g,50);assert.equal(g.score,score);}});
test('hazards cycle and damage only a player standing in the active vent',()=>{const g=fresh({level:2});g.enemies=[];const h=g.hazards[0];g.elapsed=-(h.x/500)%h.period+h.period;g.player.x=h.x+10;g.player.y=VIEW.ground-g.player.h;tick(g);assert.ok(h.active);assert.equal(g.player.hp,92);});
test('hazard state is isolated across simultaneous missions and restarts',()=>{const a=fresh({level:2}),b=fresh({level:2});assert.notEqual(a.hazards[0],b.hazards[0]);a.hazards[0].active=true;assert.equal(b.hazards[0].active,false);});
test('projectile damage uses invulnerability; dash protects against stacked damage',()=>{const g=fresh();g.enemies=[];const at=()=>({x:g.player.x,y:g.player.y+10,w:9,h:6,vx:0,vy:0,life:2});g.enemyShots=[at(),at()];tick(g);assert.equal(g.player.hp,94);tick(g,60);g.enemyShots=[at()];tick(g,1,{dash:true});assert.equal(g.player.hp,94);});
test('boss second phase activates only below its health threshold',()=>{const g=fresh({level:4});g.enemies=[];g.relays.forEach(r=>r.hp=0);g.player.x=g.boss.x-250;tick(g);assert.equal(g.boss.active,true);assert.equal(g.boss.phase2,false);g.boss.hp=g.boss.maxHp*.4;tick(g);assert.equal(g.boss.phase2,true);});
test('a loss freezes combat; retry can retain the mission start score',()=>{const g=fresh({level:2,score:1400});g.enemies=[];g.player.hp=1;g.enemyShots=[{x:g.player.x,y:g.player.y,w:9,h:6,vx:0,vy:0,life:1}];tick(g);assert.equal(g.phase,'lost');assert.equal(g.fire(),false);const retry=fresh({level:g.level,score:g.startScore});assert.equal(retry.level,2);assert.equal(retry.score,1400);assert.equal(retry.player.hp,100);});
test('checkpoint validation rejects invalid or incompatible saved state',()=>{const v={version:2,level:3,mode:'recruit',character:'atlas',score:3450};assert.deepEqual(validateCheckpoint(JSON.stringify(v)),v);for(const bad of [null,'broken',{...v,version:1},{...v,level:5},{...v,character:'__proto__'},{...v,score:-1},{...v,mode:'god'}])assert.equal(validateCheckpoint(bad),null);});
// Normal combat inputs, no direct damage calls: prove each mission can be played through.
test('a moving, firing operative can clear all combat layouts with objective detours',()=>{for(const character of ['mara','atlas'])for(let level=0;level<5;level++){const g=fresh({character,level});for(let i=0;i<16000&&g.phase==='running';i++){
 const p=g.player;let right=true,left=false,jump=false;
 // Stop briefly at elevated data keys and jump until they are collected.
 const k=g.caches.find(k=>!k.taken);if(k&&p.x>k.x-18&&p.x<k.x+20){right=false;jump=i%50===0;}
 // Once in shooting range, stay in front of the boss until it falls.
 if(g.boss?.active&&g.boss.hp>0&&p.x>g.boss.x-430){right=false;p.facing=1;}
 // A missed engineer must be collected before extraction.
 const c=g.civilians.find(c=>!c.rescued&&g.relays[g.civilians.indexOf(c)].hp<=0);if(c&&p.x>c.x+40){right=false;left=true;}
 if(g.boss?.hp===0&&p.x<g.spec.exit)right=true;
 g.step(1/60,{right,left,jump,fire:true,dash:false});
 }
 assert.equal(g.phase,'won',`${character} mission ${level+1}: hp ${g.player.hp}, x ${g.player.x}, objectives ${JSON.stringify(objectives(g))}`);
}});
