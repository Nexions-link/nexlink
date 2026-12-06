'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const {setTimeout:pause}=require('node:timers/promises');
const Core=require('./public/core.js');
const port=36992;
const client=async()=>{
 const ws=new WebSocket('ws://127.0.0.1:'+port+'/ws'),all=[];
 ws.addEventListener('message',e=>all.push(JSON.parse(e.data)));
 await new Promise((ok,no)=>{const wait=setTimeout(()=>no(Error('open timeout')),3000);ws.addEventListener('open',()=>{clearTimeout(wait);ok()},{once:true});ws.addEventListener('error',()=>{clearTimeout(wait);no(Error('WS error'))},{once:true})});
 return {ws,send:data=>ws.send(JSON.stringify(data)),take:async(kind,pred=()=>true)=>{
  for(let i=0;i<180;i++){
   const ix=all.findIndex(m=>m.type===kind&&pred(m));
   if(ix>=0)return all.splice(ix,1)[0];
   const err=all.find(x=>x.type==='error');if(err)throw Error(err.message);
   await pause(9);
  }
  throw Error('Timed out waiting for '+kind+': '+JSON.stringify(all.at(-1)).slice(-600));
 }};
};
(async()=>{
 const child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port)},stdio:'ignore'}); const peers=[];
 try {
  await pause(230);
  const h=await fetch('http://127.0.0.1:'+port+'/');
  const html=await h.text();
  assert.match(html,/\/app\.js\?v=neon1/);assert.match(html,/ночной город/);
  const art=await(await fetch('http://127.0.0.1:'+port+'/app.js?v=neon1')).text();
  assert.match(art,/window\.NBGNeon=Object\.freeze/);assert.doesNotMatch(art,/paintCityWall|cityWallBricks|paintPoleDancer/);
  const css=await(await fetch('http://127.0.0.1:'+port+'/style.css?v=neon1')).text();
  assert.match(css,/data:image\/svg\+xml;base64/);assert.doesNotMatch(css,/fonts.googleapis.com/);
  const deck=Core.TILES;assert.equal(deck.reduce((v,t)=>v+t.count,0),72);
  for(const entry of deck)for(let r=0;r<4;r++)assert.equal(Core.rotated(entry,r).edges[(r+3)%4],entry.edges[3]);
  const a=await client();let b=await client();peers.push(a,b);
  a.send({type:'create',name:'Алиса'});const aj=await a.take('joined');
  b.send({type:'join',room:aj.room,name:'Борис'});const bj=await b.take('joined');
  await a.take('state',s=>s.players.length===2);
  await pause(55);a.send({type:'start'});
  let active=a,lastBoardSize=1,placed=0,finished=null,activeId=aj.playerId;
  const seen=new Set();
  for(let i=0;i<72;i++){
   const turn=await active.take('state',s=>s.status==='finished'||s.phase==='tile'&&s.turnPlayerId===s.you&&s.board.length===lastBoardSize);
   if(turn.status==='finished'){finished=turn;break;}
   assert.ok(turn.moves.length>0);
   if(placed===1&&activeId===bj.playerId){
    b.ws.close();b=await client();peers.push(b);await pause(45);b.send({type:'join',room:aj.room,name:'Борис',token:bj.token});
    const byToken=await b.take('joined');assert.equal(byToken.playerId,bj.playerId);
    await b.take('state',s=>s.phase==='tile'&&s.you===s.turnPlayerId);
    active=b;
   }
   const valid=turn.moves[(i*7)%turn.moves.length];await pause(38);
   active.send({type:'place',x:valid.x,y:valid.y,rotation:valid.rotations[0]});
   const placement=await active.take('state',s=>s.phase==='meeple'&&s.you===s.turnPlayerId&&s.board.length===lastBoardSize+1);
   const target=placement.meepleOptions.find(o=>!seen.has(o.type))||placement.meepleOptions.find(o=>o.type!=='field');
   await pause(40);
   if(target){seen.add(target.type);active.send({type:'meeple',feature:target.type,index:target.index});}
   else active.send({type:'skip'});
   lastBoardSize++;placed++;
   const next=await active.take('state',s=>s.status==='finished'||s.phase==='tile'&&s.board.length===lastBoardSize);
   if(next.status==='finished'){finished=next;break;}
   activeId=next.turnPlayerId;active=activeId===aj.playerId?a:b;
  }
  assert.equal(finished?.status,'finished');
  assert.equal(finished.board.length+finished.discarded,72);
  assert.ok(finished.winners.length>0);
  assert.ok(finished.players.some(p=>p.score>0));
  assert.ok(placed>62,'substantial full board');
  console.log('Full two-player match, nicknames, reconnect, turns, placement, scoring, 72 tiles, art entry: OK. Types: '+[...seen].join(', '));
 } finally {for(const p of peers)try{p.ws.close()}catch{}child.kill();}
})().catch(err=>{console.error(err);process.exitCode=1;});
