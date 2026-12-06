'use strict';
// Reconstructs the portable game source archive during Render's build phase.
// Does not modify or depend on any other project or service.
const fs=require('node:fs');
const zlib=require('node:zlib');
const crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');
let b64='';
for(let i=0;i<7;i++) b64+=fs.readFileSync('payload.'+String(i).padStart(2,'0'),'utf8').trim();
const tar=zlib.brotliDecompressSync(Buffer.from(b64,'base64'));
const sha=crypto.createHash('sha256').update(tar).digest('hex');
if(sha!=='27c5b4bb62a4092b17818beb74752b3560dde50003a5e8428db28a012febe9f4')throw Error('Source integrity verification failed');
const p=spawnSync('tar',['-xf','-'],{input:tar,stdio:['pipe','inherit','inherit']});
if(p.error||p.status!==0)throw p.error||Error('Cannot extract game source: '+p.status);
if(!fs.existsSync('server.js')||!fs.existsSync('public/index.html'))throw Error('Missing extracted game files');

// Client-only visual update. Rules, networking and saved room state are unchanged.
const spriteCode=zlib.brotliDecompressSync(
  Buffer.from(fs.readFileSync('visuals.patch.br64','utf8').trim(),'base64')
).toString('utf8');
if(crypto.createHash('sha256').update(spriteCode).digest('hex')!=='0ae91abdbba8c8a6d503824357ab953d26a85dec4707c863fc44d17399591b43')
  throw Error('Visual addon integrity verification failed');
const appPath='public/app.js';
let app=fs.readFileSync(appPath,'utf8');
function inject(oldPart,newPart){
  if(!app.includes(oldPart))throw Error('Game rendering changed: '+oldPart.slice(0,40));
  app=app.replace(oldPart,newPart);
}
inject('const C=window.FortressCore;', 'const C=window.FortressCore;\n'+spriteCode);
inject("drawMeeple(ctx,who?.color||'#eee',p.meeple.type,px+s*fx/100,py+s*fy/100,Math.max(14,s*.30));",
  "if(p.meeple.type==='monastery')drawMeeple(ctx,who?.color||'#eee',p.meeple.type,px+s*fx/100,py+s*fy/100,Math.max(14,s*.30));");
inject(" if(state.status==='playing'&&state.phase==='meeple'&&state.placed){\n   const p=state.board.find",
  " spriteAnimation.paint(ctx,state.board,state.players,performance.now(),s,(x,y)=>coords(x,y));\n if(spriteAnimation.hasActors(state.board)&&!document.hidden) setTimeout(scheduleDraw,60);\n if(state.status==='playing'&&state.phase==='meeple'&&state.placed){\n   const p=state.board.find");
fs.writeFileSync(appPath,app);
console.log('Замки и дороги: обновлены анимации тракторов, машин и строителей.');
require('./apply-shield.cjs');
require('./v2-server.cjs');
require('./v2-ui.cjs');
require('./v2-art.cjs');
require('./v2-check.cjs');

console.log('Замки и дороги: исходники распакованы и проверены.');
require('./neon-patch.cjs');
require('node:child_process').execFileSync(process.execPath,['neon-integration.cjs'],{stdio:'inherit'});
