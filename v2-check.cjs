'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
for(const f of ['server.js','public/app.js','public/index.html','public/style.css']){
 if(!fs.existsSync(f))throw Error('Missing built game asset '+f);
}
const app=fs.readFileSync('public/app.js','utf8');
const html=fs.readFileSync('public/index.html','utf8');
const server=fs.readFileSync('server.js','utf8');
for(const marker of ['paintVenueTile(context)','paintPoleDancer(ctx','paintCityWall(ctx','const speed=m.type===','onChatMessage(msg)','chatSync(msg.chat)']){
 assert(app.includes(marker),'Missing client feature: '+marker);
}
assert(html.includes('id="chatForm"')&&html.includes('Публичный дом'));
assert(server.includes("case 'chat':return sendChat(client,msg);"));
cp.execFileSync(process.execPath,['--check','server.js'],{stdio:'inherit'});
cp.execFileSync(process.execPath,['--check','public/app.js'],{stdio:'inherit'});
cp.execFileSync(process.execPath,['--test','tests/game.test.js','tests/server.test.js'],{stdio:'inherit'});
console.log('Full game and chat update validated before Render deployment.');