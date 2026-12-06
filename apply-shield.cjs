'use strict';
const fs=require('node:fs');
const name='public/app.js',addon=fs.readFileSync('shield-addon.js','utf8');
let code=fs.readFileSync(name,'utf8');
if(code.includes('function paintBonusShield('))process.exit(0);
function replaceOnce(oldText,newText){
 if(!code.includes(oldText))throw Error('Shield art patch failed: game client changed at '+oldText.slice(0,70));
 code=code.replace(oldText,newText);
}
replaceOnce('function drawTile(context,id,rot,x,y,s){',addon+'\nfunction drawTile(context,id,rot,x,y,s,deferShield=false){');
const oldShield=` if(t.shield){
   context.fillStyle='#7d4a39';context.beginPath();context.moveTo(49,39);context.lineTo(58,39);context.lineTo(58,48);context.lineTo(53.5,53);context.lineTo(49,48);context.closePath();context.fill();
   context.fillStyle='#f2d18a';context.fillRect(52.5,40,2,9);context.fillRect(50,44,7,2);
 }`;
replaceOnce(oldShield,' if(t.shield&&!deferShield)paintBonusShield(context,t);');
replaceOnce('drawTile(ctx,p.id,p.rot,px,py,s);ctx.restore();', 'drawTile(ctx,p.id,p.rot,px,py,s,true);ctx.restore();');
replaceOnce(' spriteAnimation.paint(ctx,state.board,state.players,performance.now(),s,(x,y)=>coords(x,y));',
` spriteAnimation.paint(ctx,state.board,state.players,performance.now(),s,(x,y)=>coords(x,y));
 // Keep bonus shields visible even when an animated builder is working nearby.
 for(const p of state.board){
   if(!C.BY_ID[p.id]?.shield)continue;
   const [px,py]=coords(p.x,p.y);
   if(px+s<0||py+s<0||px>canvasDims.w||py>canvasDims.h)continue;
   ctx.save();ctx.translate(px,py);ctx.scale(s/100,s/100);
   paintBonusShield(ctx,C.rotated(C.BY_ID[p.id],p.rot));ctx.restore();
 }`);
fs.writeFileSync(name,code);console.log('Added prominent city bonus shields to '+name);
