import {boardGame} from '../public/carrom-game.js'
import assert from 'node:assert/strict'
function settle(g,fps=60){
 for(let f=0;f<fps*12&&g.busy;f++)g.tick(1/fps)
 assert.equal(g.busy,false,'a shot must come to rest')
 assert(g.men.every(m=>Number.isFinite(m.x+m.y)&&m.x>0&&m.y>0&&m.x<600&&m.y<600))
}
for(const fps of [20,30,60,120]){
 const g=boardGame()
 assert.equal(g.men.length,19)
 g.fire(0,.99);settle(g,fps)
 assert.equal(g.score[0],1);assert.equal(g.turn,0)
 g.fire(0,0);settle(g,fps)
 assert.equal(g.turn,1)
 g.opponent();assert(g.busy);settle(g,fps)
 const h=boardGame()
 h.score[0]=2;h.position(300)
 h.fire(Math.atan2(-275,480),.6);settle(h,fps)
 assert.equal(h.score[0],1);assert.equal(h.turn,1)
 const q=boardGame()
 q.men.splice(1)
 q.men[0].x=25;q.men[0].y=25
 q.score[0]=3;q.fire(0,.5);settle(q,fps)
 assert.equal(q.score[0],5);assert.equal(q.winner,0)
 q.fire(0,1);assert(!q.busy)
}
for(let n=0;n<25;n++){
 const g=boardGame()
 for(let i=0;i<160&&g.winner===-1;i++){
  if(g.turn)g.opponent()
  else{g.position(300+190*Math.sin(i+n));g.fire(.5*Math.cos(i+n),.72)}
  settle(g,30)
 }
 assert(g.winner!==-1,'match must finish')
}
console.log('PASS · strikes at 4 frame rates, hit, foul, queen, AI turns, end state, 25 full matches')
