'use strict';
const fs=require('node:fs');
const filename='public/app.js',addon=fs.readFileSync('v2-visual.js','utf8');
let s=fs.readFileSync(filename,'utf8');
function one(a,b){if(!s.includes(a))throw Error('v2 art incompatible: '+a.slice(0,85));s=s.replace(a,b);}
one('const C=window.FortressCore;', 'const C=window.FortressCore;\n'+addon);
const tileStart=s.indexOf('function drawTile(');
const start=s.indexOf(' if(t.monastery){',tileStart),end=s.indexOf(' if(t.shield',start);
if(tileStart<0||start<0||end<0||end-start>1300)throw Error('Cannot find original monastery art');
s=s.slice(0,start)+' if(t.monastery)paintVenueTile(context);\n'+s.slice(end);
const builderStart=s.indexOf('  function builder(ctx,'),builderEnd=s.indexOf('  function paint(ctx,board,players,timestamp,zoom,toScreen){',builderStart);
if(builderStart<0||builderEnd<0)throw Error('Cannot find builder animation');
s=s.slice(0,builderStart)+
'  function builder(ctx,px,py,zoom,color,time,shift,actor,toScreen){\n    paintCityWall(ctx,actor,toScreen,zoom,color);\n  }\n'+s.slice(builderEnd);
one("shift:hash(m.playerId+id)/4294967296});","shift:hash(m.playerId+id)/4294967296,region});");
one('builder(ctx,px,py,zoom,ownerColor,time,actor.shift);','builder(ctx,px,py,zoom,ownerColor,time,actor.shift,actor,toScreen);');
one("const speed=m.type==='field'?.40:.71;", "const speed=m.type==='field'?.40:.23;");
one("ctx.fillStyle='#125bb7';ctx.strokeStyle='#104377';ctx.lineWidth=1.5;","ctx.fillStyle=playerColor;ctx.strokeStyle='#263a37';ctx.lineWidth=1.5;");
one("ctx.fillStyle='#266fcc';ctx.beginPath();ctx.roundRect(-6,-20,17,14,3);","ctx.fillStyle=playerColor;ctx.beginPath();ctx.roundRect(-6,-20,17,14,3);");
const anchor=' spriteAnimation.paint(ctx,state.board,state.players,performance.now(),s,(x,y)=>coords(x,y));';
one(anchor,anchor+'\n for(const tile of state.board){\n  if(!C.BY_ID[tile.id]?.monastery)continue;\n  const [vx,vy]=coords(tile.x+.50,tile.y+.68);\n  paintPoleDancer(ctx,vx,vy,s,performance.now()/1000,tile.x*7.31+tile.y*1.17);\n }');
one("if(spriteAnimation.hasActors(state.board)&&!document.hidden) setTimeout(scheduleDraw,60);",
    "if((spriteAnimation.hasActors(state.board)||state.board.some(t=>C.BY_ID[t.id]?.monastery))&&!document.hidden) setTimeout(scheduleDraw,100);");
fs.writeFileSync(filename,s);
console.log('Venue dancers, colored tractors, slow cars and city perimeter building enabled.');