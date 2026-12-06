'use strict';
const fs=require('node:fs');
const filename='server.js';
let s=fs.readFileSync(filename,'utf8');
function one(a,b){if(!s.includes(a))throw Error('Chat patch incompatible: '+a.slice(0,55));s=s.replace(a,b);}
one("placed:r.placed,log:r.log,discarded:r.discarded||0",
    "placed:r.placed,log:r.log,chat:r.chat||[],discarded:r.discarded||0");
one("log:[],created:now(),updated:now(),discarded:0",
    "log:[],chat:[],created:now(),updated:now(),discarded:0");
one("spot.meeple={playerId:p.id,type:msg.feature,index:msg.index}",
    "spot.meeple={playerId:p.id,type:msg.feature,index:msg.index,placedAt:now()}");
one("monastery:'монастырь'}[msg.feature]","monastery:'публичный дом'}[msg.feature]");
s=s.replaceAll(" (монастырь)"," (публичный дом)").replaceAll(" (недостроенный монастырь)"," (незавершённый публичный дом)");
const addon=[
"function sendChat(client,msg){",
"  const room=roomFor(client);",
"  const player=room?.players.find(p=>p.id===client.playerId && p.connection===client);",
"  if(!player)return error(client,'Для переписки нужно войти в комнату.');",
"  if(typeof msg.text!=='string')return;",
"  const text=[...msg.text.replace(/[\\u0000-\\u001f\\u007f]/g,' ').trim()].slice(0,280).join('');",
"  if(!text)return;",
"  if(now()-(player.lastChat||0)<1000)return error(client,'Подождите секунду перед следующим сообщением.');",
"  player.lastChat=now();",
"  const entry={id:makeId(5),senderId:player.id,name:player.name,color:player.color,text,time:now()};",
"  (room.chat||=[]).push(entry);",
"  if(room.chat.length>60)room.chat.shift();",
"  room.updated=now();",
"  for(const p of room.players)if(p.connection)send(p.connection,{type:'chat',room:room.code,entry});",
"}",
"function handle(client,msg){"
].join('\n');
one("function handle(client,msg){",addon);
one("case 'skip':return skipMeeple(client);","case 'skip':return skipMeeple(client);\n    case 'chat':return sendChat(client,msg);");
fs.writeFileSync(filename,s);
console.log('Chat protocol and event time enabled.');