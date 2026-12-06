'use strict';
const {spawn}=require('node:child_process');
const {setTimeout:pause}=require('node:timers/promises');
const assert=require('node:assert/strict');
const port=36991;
async function client(){
 const ws=new WebSocket('ws://127.0.0.1:'+port+'/ws');
 await new Promise((ok,bad)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',bad,{once:true});});
 const backlog=[];
 ws.addEventListener('message',e=>backlog.push(JSON.parse(e.data)));
 return {ws,send:data=>ws.send(JSON.stringify(data)),take:async(kind,pred=()=>true)=>{
  for(let i=0;i<130;i++){
   const ix=backlog.findIndex(m=>m.type===kind&&pred(m));
   if(ix>=0)return backlog.splice(ix,1)[0];
   await pause(15);
  }
  throw Error('Timed out waiting for '+kind+': '+JSON.stringify(backlog).slice(-600));
 }};
}
(async()=>{
 const child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port)}});
 try{
  await pause(250);
  const a=await client(),b=await client();
  a.send({type:'create',name:'Алиса'});
  const room=(await a.take('joined')).room;
  const initial=await a.take('state');assert(Array.isArray(initial.chat));
  b.send({type:'join',room,name:'Борис'});
  await b.take('joined');await b.take('state');
  await pause(80);
  a.send({type:'chat',text:'Привет из чата'});
  const seen=await b.take('chat');
  assert.equal(seen.entry.name,'Алиса');
  assert.equal(seen.entry.text,'Привет из чата');
  await pause(1100);
  b.send({type:'chat',text:'  тест <script>alert(1)</script>  '});
  const reply=await a.take('chat');
  assert.equal(reply.entry.name,'Борис');
  assert.equal(reply.entry.text,'тест <script>alert(1)</script>');
  await pause(100);
  b.ws.close();
  await pause(100);
  const c=await client();
  c.send({type:'join',room,name:'Борис',token:(await b.take('joined',()=>true).catch(()=>({token:null}))).token});
  // A lobby rejoin without token creates a new participant; chat still has room history.
  const jr=await c.take('joined');
  assert.equal(jr.room,room);
  const state=await c.take('state');
  assert.equal(state.chat.length,2);
  assert.equal(state.chat[0].text,'Привет из чата');
  assert.equal(state.chat[1].name,'Борис');
  a.ws.close();c.ws.close();
  console.log('2-player room chat and history verified');
 }finally{child.kill();}
})().catch(err=>{console.error(err);process.exitCode=1;});