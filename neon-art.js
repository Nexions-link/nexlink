/* Original art for the night district. No rule engine, input state or network dependency. */
(() => {
 'use strict';
 const E=[[50,0],[100,50],[50,100],[0,50]];
 const C={ink:'#0a1226',grid:'#2c4161',field:'#213b3d',fieldEdge:'#426b5f',soil:'#18343a',
  city:'#65395d',cityDark:'#3b2d53',cityLine:'#f89bc2',cityTrim:'#a179b6',cyan:'#66e4e6',road:'#214760',rail:'#10283f',gold:'#ffd58a'};
 const cache=new Map();
 function poly(ctx,p,fill,stroke,width=1){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
 function segment(ctx,p,stroke,width=1){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
 function seedFor(id){return id.charCodeAt(0)*8161}
 function tower(ctx,x,y,w,h,accent){
  poly(ctx,[[x,y],[x+w*.68,y-3],[x+w,y],[x+w,y+h],[x,y+h]],C.cityDark,accent,1);
  segment(ctx,[[x+w*.68,y-2],[x+w*.68,y+h]],'#8f79ab',.55);
  for(let i=3;i<h-1;i+=3)segment(ctx,[[x+2,y+i],[x+w*.49,y+i]],'#f7a7ca',.7);
 }
 function city(ctx,t){
  for(const g of t.cities){
   const depth=g.length===1?t.cities.length>1?24:35:57;
   if(g.length===4){
    ctx.fillStyle=C.city;ctx.fillRect(0,0,100,100);
    ctx.strokeStyle=C.cityTrim;ctx.lineWidth=1;ctx.strokeRect(4,4,92,92);
    for(const [x,y,w,h] of [[13,13,16,19],[38,11,15,23],[65,13,18,18],[12,62,18,22],[38,66,15,17],[66,60,21,24]])tower(ctx,x,y,w,h,C.cityLine);
    continue;
   }
   for(const d of g){
    ctx.save();ctx.translate(50,50);ctx.rotate(d*Math.PI/2);ctx.translate(-50,-50);
    poly(ctx,[[0,-2],[100,-2],[88,depth*.53],[70,depth],[30,depth],[12,depth*.53]],C.city,C.cityLine,1.35);
    // Tower windows follow the actual city polygon, not the tile's outline.
    for(const [x,y,w,h] of [[17,4,12,9],[39,4,14,13],[63,4,14,10]])tower(ctx,x,y,w,Math.min(h,depth*.55),C.cityLine);
    segment(ctx,[[21,depth*.56],[32,depth*.77],[67,depth*.77],[80,depth*.56]],C.cityTrim,.8);
    ctx.restore();
   }
   if(g.length>1){ctx.fillStyle=C.city;ctx.beginPath();ctx.arc(50,50,17,0,7);ctx.fill();
    poly(ctx,[[41,43],[46,38],[55,38],[59,43],[59,56],[53,63],[45,61],[41,55]],C.cityDark,C.cityTrim,.9);
   }
  }
 }
 function roadway(ctx,g){
  function line(color,width,dashes=[]){
   ctx.beginPath();ctx.moveTo(...E[g[0]]);
   if(g.length===2){
    if((g[0]+2)%4===g[1])ctx.lineTo(...E[g[1]]);
    else ctx.quadraticCurveTo(50,50,...E[g[1]]);
   }else ctx.lineTo(50,50);
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='butt';ctx.setLineDash(dashes);ctx.stroke();ctx.setLineDash([]);
  }
  line(C.rail,19);line(C.cyan,15);line(C.road,11);line('#b0fbef',1,[4,4]);
 }
 function venue(ctx){
  poly(ctx,[[29,30],[36,23],[64,23],[71,30],[71,66],[64,75],[36,75],[29,66]],'#221d48','#b48af0',2);
  poly(ctx,[[35,38],[45,28],[55,28],[65,38],[65,57],[55,68],[45,68],[35,57]],'#3a3566','#d2a4f4',1);
  for(const d of [4,9,14])segment(ctx,[[43,52-d/2],[50,42-d/2],[57,52-d/2]],d===4?'#f935ac':'#f3a5f2',1.8);
  segment(ctx,[[45,61],[55,61]],'#7bf9ec',1.5);
 }
 function staticTile(ctx,t,id){
  const tone=seedFor(id);
  ctx.fillStyle=C.ink;ctx.fillRect(0,0,100,100);
  ctx.fillStyle=C.soil;ctx.fillRect(1,1,98,98);
  for(let i=1;i<6;i++)segment(ctx,[[0,i*16],[100,i*16]],'#315058',.65);
  for(let i=1;i<5;i++)segment(ctx,[[i*20,0],[i*20,100]],'#2a4a51',.65);
  for(let i=0;i<8;i++){
   const x=6+(tone*13+i*29)%80,y=6+(tone*17+i*31)%82;
   ctx.fillStyle=C.field;ctx.fillRect(x,y,13,9);
   for(let j=1;j<12;j+=3)segment(ctx,[[x+j,y+8],[x+j+2,y+2]],C.fieldEdge,.85);
  }
  city(ctx,t);
  for(const g of t.roads)roadway(ctx,g);
  if(t.roads.length>=3){poly(ctx,[[40,44],[44,40],[56,40],[60,44],[60,56],[56,60],[44,60],[40,56]],C.rail,'#82e1ed',1.3);ctx.fillStyle='#ffcb85';ctx.fillRect(48,48,4,4)}
  if(t.monastery)venue(ctx);
  // Thin corner index marks are cut off at segment joins by design.
  for(const [x,y,h,v] of [[1,1,1,1],[99,1,-1,1],[99,99,-1,-1],[1,99,1,-1]])segment(ctx,[[x+h*6,y],[x,y],[x,y+v*6]],'#758db4',.9);
 }
 function tile(ctx,t,id,rotation,x,y,s){
  const key=id+':'+rotation;let image=cache.get(key);
  if(!image){
   image=document.createElement('canvas');image.width=image.height=128;
   const c=image.getContext('2d');c.scale(1.28,1.28);staticTile(c,t,id);
   // Exactly one small bitmap per orientation in the 24-topology catalog.
   if(cache.size>=96)cache.delete(cache.keys().next().value);
   cache.set(key,image);
  }
  ctx.drawImage(image,x,y,s,s);
 }
 function shield(ctx,x,y){
  ctx.save();ctx.translate(x,y);
  poly(ctx,[[-12,-11],[0,-16],[12,-11],[10,5],[0,14],[-10,5]],'#24223c',C.gold,2.4);
  segment(ctx,[[-5,-2],[0,3],[6,-4]],'#fff0bc',2.4);
  ctx.restore();
 }
 function token(ctx,x,y,size,color,kind,heading=0){
  ctx.save();ctx.translate(x,y);ctx.scale(size/24,size/24);
  ctx.fillStyle='#080d1a';ctx.beginPath();ctx.ellipse(0,7,10,4,0,0,7);ctx.fill();
  const edge='#fff1fa';
  if(kind==='road'){
   ctx.rotate(heading);
   poly(ctx,[[-12,-4],[-6,-7],[6,-7],[12,-3],[12,3],[6,7],[-8,7],[-12,3]],color,edge,1);
   poly(ctx,[[-5,-4],[4,-4],[6,0],[4,4],[-5,4]],'#16344e','#a6f1ef',.7);
   segment(ctx,[[9,-3],[10,-3],[10,3],[9,3]],'#fff5a6',1.5);
  }else if(kind==='field'){
   ctx.rotate(heading);
   poly(ctx,[[0,-7],[5,-3],[11,-6],[13,-4],[10,3],[5,4],[0,8],[-5,4],[-10,3],[-13,-4],[-11,-6],[-5,-3]],color,edge,1.1);
   poly(ctx,[[0,-4],[4,0],[0,4],[-4,0]],'#122e42','#a2ffeb',.8);
  }else{
   poly(ctx,[[-7,-6],[-4,-11],[4,-11],[7,-6],[6,1],[11,4],[9,9],[4,9],[3,12],[-3,12],[-4,9],[-9,9],[-11,4],[-6,1]],color,edge,1.2);
   poly(ctx,[[-5,-7],[5,-7],[5,-3],[-5,-3]],'#142a48','#79f3ed',.9);
   if(kind==='city')segment(ctx,[[-5,5],[0,2],[5,5]],'#fff2b1',1.1);
   else segment(ctx,[[-3,4],[3,4]],'#defcff',1.1);
  }
  ctx.restore();
 }
 window.NBGNeon=Object.freeze({tile,shield,token});
})();
