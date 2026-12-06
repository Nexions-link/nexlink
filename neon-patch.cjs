'use strict';
const fs=require('node:fs');
const path=require('node:path');
const publicDir=path.join(__dirname,'public');
const file=type=>path.join(publicDir,type);
function one(s,a,b){
 if(!s.includes(a)||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Neon patch anchor: '+a.slice(0,80));
 return s.replace(a,b);
}
function range(s,a,b,replacement=''){
 const i=s.indexOf(a),j=s.indexOf(b,i+1);
 if(i<0||j<=i)throw Error('Neon patch range: '+a);
 return s.slice(0,i)+replacement+s.slice(j);
}
let s=fs.readFileSync(file('app.js'),'utf8');
s=range(s,'// Colorful adults-only cabaret artwork','// Decorative, client-only animations.');
s=range(s,'  function painter(ctx,px,py,angle,size,playerColor,time){','  function paint(ctx,board,players,timestamp,zoom,toScreen){',`  function painter(ctx,px,py,angle,size,playerColor){
    window.NBGNeon.token(ctx,px,py,size,playerColor,'field',angle);
  }
  function car(ctx,px,py,angle,size,playerColor){
    window.NBGNeon.token(ctx,px,py,size,playerColor,'road',angle);
  }
`);
s=range(s,"      if(m.type==='city'){","      const speed=", "      if(m.type==='city')continue;\n");
s=one(s,"  return {paint,hasActors:board=>board?.some(t=>t.meeple&&t.meeple.type!=='monastery')||false};","  return {paint,hasActors:board=>!reducedMotion.matches&&(board?.some(t=>['road','field'].includes(t.meeple?.type))||false)};");
s=range(s,'// A prominent golden coat of arms','function scheduleDraw()',`function paintBonusShield(context,tile){
 if(!tile.shield||!tile.cities.length)return;
 const [x,y]=featurePoint(tile,'city',0);
 // Separate from the ownership marker without touching the rules or its hit target.
 const cell=tile.cities[0],dir=cell.length===4?0:cell[0];
 const offsets=[[20,0],[0,20],[-20,0],[0,-20]];
 const [dx,dy]=offsets[dir];
 window.NBGNeon.shield(context,x+dx,y+dy);
}
function drawTile(context,id,rot,x,y,s,deferShield=false){
 const t=C.rotated(C.BY_ID[id],rot);
 window.NBGNeon.tile(context,t,id,rot,x,y,s);
 if(t.shield&&!deferShield){
  context.save();context.translate(x,y);context.scale(s/100,s/100);
  paintBonusShield(context,t);context.restore();
 }
}
function drawMeeple(context,color,type,screenX,screenY,size){
 window.NBGNeon.token(context,screenX,screenY,size,color,type);
}
`);
s=one(s,"if(p.meeple.type==='monastery')drawMeeple","if(p.meeple.type==='monastery'||p.meeple.type==='city')drawMeeple");
s=range(s," for(const tile of state.board){\n  if(!C.BY_ID[tile.id]?.monastery)continue;"," for(const p of state.board){\n   if(!C.BY_ID[p.id]?.shield)continue;"," // Keep scoring badges visible above tile art and moving tokens.\n");
s=one(s,"if((spriteAnimation.hasActors(state.board)||state.board.some(t=>C.BY_ID[t.id]?.monastery))&&!document.hidden) setTimeout(scheduleDraw,100);","if(spriteAnimation.hasActors(state.board)&&!document.hidden) setTimeout(scheduleDraw,110);");
for(const [a,b] of Object.entries({"#dce4d0":"#111a31","#b6c6ab77":"#3f59816f","#f5ecd4c5":"#254864a6","#bd9754":"#59d6da","#b18443":"#b9fbef","#26352833":"#071020a8","#fff3be":"#ffe1a0","#395840":"#253467","#3c7450":"#224467"}))s=s.replaceAll(a,b);
s=s.replaceAll('публичного дома','ночного клуба').replaceAll('Публичный дом','Ночной клуб').replaceAll('публичный дом','ночной клуб');
s=s.replace('div.textContent=line;','div.textContent=line.replaceAll("публичный дом","ночной клуб").replaceAll("публичного дома","ночного клуба");');
fs.writeFileSync(file('app.js'),fs.readFileSync(path.join(__dirname,'neon-art.js'),'utf8')+'\n'+s);
let html=fs.readFileSync(file('index.html'),'utf8');
html=one(html,'#182d24','#13192d');
html=one(html,'/style.css','/style.css?v=neon1');
html=one(html,'  <script src="/app.js"></script>','  <script src="/app.js?v=neon1"></script>');
html=one(html,'Построй своё<br><em>королевство.</em>','Построй свой<br><em>ночной город.</em>');
html=one(html,'Выкладывай земли, соединяй дороги и города, занимай публичные дома и поля. Пригласи друзей — играть можно прямо с телефона.','Соединяй магистрали, достраивай кварталы, занимай поля и ночные клубы. Пригласи друзей: играть можно прямо с телефона.');
html=one(html,'<div class="brand-mark">♜</div>','<div class="brand-mark"><span aria-hidden="true">▧</span></div>');
html=one(html,'<div class="preview-art" aria-hidden="true"><div class="mini city">♜</div><div class="mini lane">➵</div><div class="mini house">⌂</div><div class="mini fields">✿</div></div>','<div class="preview-art" aria-hidden="true"><div class="mini city">▥</div><div class="mini lane">⇢</div><div class="mini house">◇</div><div class="mini fields">▨</div></div>');
html=html.replaceAll('публичный дом','ночной клуб').replaceAll('публичных домов','ночных клубов').replaceAll('Публичный дом','Ночной клуб');
fs.writeFileSync(file('index.html'),html);
const raw=fs.readFileSync(file('style.css'),'utf8'),clean=raw.replace(/^@import[^\n]*\n/,'');
const cover=fs.readFileSync(path.join(__dirname,'neon-cover.svg')).toString('base64');
const css=fs.readFileSync(path.join(__dirname,'neon-style.css'),'utf8').replace("/neon-cover.svg",'data:image/svg+xml;base64,'+cover);
fs.writeFileSync(file('style.css'),clean+'\n'+css);
console.log('NexBoardGame: original neon art, no city wall animation, rules unchanged.');
