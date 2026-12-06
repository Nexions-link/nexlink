'use strict';
const fs=require('node:fs');
function patchFile(path,changes){
 let s=fs.readFileSync(path,'utf8');
 for(const [a,b] of changes){
  if(!s.includes(a))throw Error('v2 UI incompatible with '+path+': '+a.slice(0,80));
  s=s.replace(a,b);
 }
 fs.writeFileSync(path,s);
}
patchFile('public/index.html',[
 ['<button id="rulesBtn"', '<button id="chatOpen" type="button" class="icon-btn chat-open hidden" aria-expanded="false">Чат <span id="chatUnread" class="chat-unread hidden"></span></button><button id="rulesBtn"'],
 ['  <div id="toast" class="toast hidden"', '  <div id="chatBackdrop" class="chat-backdrop hidden"></div>\n  <aside id="chatPane" class="chat-pane hidden" aria-label="Общий чат комнаты"><div class="chat-heading"><div><strong>Общий чат</strong><small>Сообщения видны всем игрокам комнаты</small></div><button id="chatClose" type="button" class="chat-close" aria-label="Закрыть чат">✕</button></div><div id="chatList" class="chat-list" aria-live="polite"></div><form id="chatForm" class="chat-form"><input id="chatInput" type="text" maxlength="280" placeholder="Написать сообщение…" autocomplete="off" aria-label="Сообщение"><button type="submit">Отправить</button></form></aside>\n  <div id="toast" class="toast hidden"']
 ]);
let html=fs.readFileSync('public/index.html','utf8');
html=html.replaceAll('монастыри','публичные дома').replaceAll('монастырей','публичных домов').replaceAll('монастырь','публичный дом').replaceAll('Монастырь','Публичный дом').replaceAll('Монастыря','Публичного дома');
fs.writeFileSync('public/index.html',html);
const chat=fs.readFileSync('v2-client.js','utf8');
patchFile('public/app.js',[
 ['function render(){',chat+'\nfunction render(){'],
 ["if(msg.type==='error')", "if(msg.type==='chat'){onChatMessage(msg);return;}\n    if(msg.type==='error')"],
 ['      state=msg;\n      if(!wasState','      state=msg;\n      chatSync(msg.chat);\n      if(!wasState'],
 ["if(msg.type==='left') {state=null;session=null;", "if(msg.type==='left') {state=null;chatSync([]);setChatVisible(false);session=null;"],
 [" $('welcome').classList.toggle('hidden',!!status);", " $('chatOpen').classList.toggle('hidden',!status);\n if(!status)setChatVisible(false);\n $('welcome').classList.toggle('hidden',!!status);"],
 ["monastery:'Монастырь'","monastery:'Публичный дом'"],
 ]);
fs.appendFileSync('public/style.css','\n'+fs.readFileSync('v2-chat.css','utf8')+'\n');
console.log('Chat UI and public-house labels enabled.');