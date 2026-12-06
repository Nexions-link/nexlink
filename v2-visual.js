// Colorful adults-only cabaret artwork and city-perimeter construction.
// Pure canvas artwork, all scoring stays unchanged.
function paintVenueTile(c){
 c.save();
 c.fillStyle='#59435b';c.beginPath();c.roundRect(25,28,51,49,7);c.fill();
 c.fillStyle='#b45878';c.beginPath();c.moveTo(20,33);c.lineTo(50,13);c.lineTo(80,33);c.closePath();c.fill();
 c.strokeStyle='#ffe0b9';c.lineWidth=2;c.beginPath();c.moveTo(23,33);c.lineTo(50,14);c.lineTo(77,33);c.stroke();
 c.fillStyle='#d5a57a';c.fillRect(29,35,43,34);
 c.fillStyle='#7d3e61';c.fillRect(44,55,14,16);
 c.fillStyle='#edc6a4';c.fillRect(34,40,7,10);c.fillRect(61,40,7,10);
 c.fillStyle='#ffe7a7';c.font='bold 11px Georgia';c.textAlign='center';c.fillText('CABARET',50,31);
 // A miniature dance stage and chrome pole visible even in the preview tile.
 c.fillStyle='#533754';c.beginPath();c.ellipse(50,74,22,9,0,0,Math.PI*2);c.fill();
 c.fillStyle='#f9b9cd';c.beginPath();c.ellipse(50,73,18,6,0,0,Math.PI*2);c.fill();
 c.strokeStyle='#c9f5ff';c.lineWidth=2.2;c.beginPath();c.moveTo(52,41);c.lineTo(52,78);c.stroke();
 c.fillStyle='#ebc3a6';c.beginPath();c.arc(58,54,4,0,7);c.fill();
 c.fillStyle='#5e283f';c.beginPath();c.moveTo(55,58);c.lineTo(61,58);c.lineTo(65,68);c.lineTo(51,68);c.closePath();c.fill();
 c.strokeStyle='#b96b4a';c.lineWidth=2;c.beginPath();c.moveTo(56,60);c.lineTo(52,49);c.moveTo(56,67);c.lineTo(53,76);c.moveTo(60,67);c.lineTo(64,75);c.stroke();
 for(const x of [30,70]){c.fillStyle='#ffcb58';c.beginPath();c.arc(x,44,3,0,7);c.fill();}
 c.restore();
}
function paintPoleDancer(c,screenX,screenY,zoom,time,seed){
 const scale=Math.max(.35,Math.min(1.45,zoom/80));
 const swing=Math.sin(time*.95+seed)*4.5;
 c.save();c.translate(screenX,screenY);c.scale(scale,scale);
 c.fillStyle='#58324d';c.beginPath();c.ellipse(0,15,25,7,0,0,Math.PI*2);c.fill();
 c.fillStyle='#ffb3cb';c.beginPath();c.ellipse(0,13,22,6,0,0,Math.PI*2);c.fill();
 c.strokeStyle='#c4edf7';c.lineWidth=3.1;c.beginPath();c.moveTo(-2,-30);c.lineTo(-2,17);c.stroke();
 c.strokeStyle='#ffffff';c.lineWidth=1.1;c.beginPath();c.moveTo(-3,-29);c.lineTo(-3,17);c.stroke();
 c.translate(5+swing*.45,-3);c.rotate(Math.sin(time*.95+seed)*.10);
 // An adult cabaret dancer in a dress; no explicit imagery.
 c.fillStyle='#6b2c3b';c.beginPath();c.ellipse(0,-12,8.5,9,0,0,Math.PI*2);c.fill();
 c.fillStyle='#efbf9d';c.beginPath();c.arc(2,-13,6,0,Math.PI*2);c.fill();
 c.fillStyle='#9f3c73';c.beginPath();c.moveTo(-4,-7);c.lineTo(7,-7);c.lineTo(13,7);c.lineTo(-10,7);c.closePath();c.fill();
 c.fillStyle='#f2cdaf';c.strokeStyle='#f2cdaf';c.lineWidth=3.4;c.lineCap='round';
 c.beginPath();c.moveTo(-4,-3);c.lineTo(-10,-20+Math.sin(time+seed)*3);c.lineTo(-3,-25);
 c.moveTo(7,-3);c.lineTo(-1,-18);c.stroke();
 c.strokeStyle='#e3b18d';c.lineWidth=3.8;c.beginPath();
 c.moveTo(-4,7);c.lineTo(-8,18);c.moveTo(8,7);c.lineTo(12,13+Math.sin(time*.85+seed)*5);c.stroke();
 c.restore();
}
function cityWallBricks(region){
 if(!region?.tiles)return [];
 const tiles=new Set(region.tiles),sides=[];
 for(const key of tiles){
  const [x,y]=key.split(',').map(Number);
  for(let d=0;d<4;d++){
   const [dx,dy]=C.neighbors[d];
   if(tiles.has(C.key(x+dx,y+dy)))continue;
   const corners=[
     [[x,y],[x+1,y]],[[x+1,y],[x+1,y+1]],
     [[x+1,y+1],[x,y+1]],[[x,y+1],[x,y]]
   ];
   sides.push({x,y,a:corners[d][0],b:corners[d][1]});
  }
 }
 if(!sides.length)return [];
 // Trace connected exterior edges, then any additional interior boundary.
 const pending=sides.slice(),ordered=[];
 while(pending.length){
  const first=pending.shift();ordered.push(first);
  let edge=first;let guard=0;
  while(pending.length&&guard++<300){
   const i=pending.findIndex(s=>s.a[0]===edge.b[0]&&s.a[1]===edge.b[1]);
   if(i<0)break;
   edge=pending.splice(i,1)[0];ordered.push(edge);
  }
 }
 const bricks=[];
 for(const e of ordered){
  for(let i=0;i<5;i++){
   const f=(i+.5)/5;
   let x=e.a[0]+(e.b[0]-e.a[0])*f,y=e.a[1]+(e.b[1]-e.a[1])*f;
   // Pull the masonry inside the city cell so it does not hide neighboring paths.
   x=e.x+.5+(x-e.x-.5)*.88;
   y=e.y+.5+(y-e.y-.5)*.88;
   bricks.push({x,y,angle:Math.atan2(e.b[1]-e.a[1],e.b[0]-e.a[0])});
  }
 }
 return bricks;
}
const oldBuilderStarts=new Map();
function paintCityWall(ctx,actor,toScreen,zoom,playerColor){
 const m=actor.meeple;
 if(!actor.wallBricks)actor.wallBricks=cityWallBricks(actor.region);
 const bricks=actor.wallBricks;if(!bricks.length)return;
 const key=String(actor.tile.x)+','+String(actor.tile.y)+':'+m.playerId;
 if(!oldBuilderStarts.has(key))oldBuilderStarts.set(key,Date.now());
 const started=Number.isFinite(m.placedAt)?m.placedAt:oldBuilderStarts.get(key);
 const count=Math.max(0,Math.min(bricks.length,Math.floor(Math.max(0,Date.now()-started)/2500)+1));
 for(let i=0;i<count;i++){
  const p=bricks[i],q=toScreen(p.x,p.y);
  if(q[0]<-zoom||q[0]>ctx.canvas.width+zoom||q[1]<-zoom||q[1]>ctx.canvas.height+zoom)continue;
  ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(p.angle);
  const a=zoom*.19,b=zoom*.102;
  ctx.fillStyle='#5f3d35';ctx.fillRect(-a/2+1,-b/2+2,a,b);
  ctx.fillStyle=i%3===0?'#d18a60':i%3===1?'#b96c4b':'#bd7753';
  ctx.fillRect(-a/2,-b/2,a-1,b-1);
  ctx.strokeStyle='#e6bb8f';ctx.lineWidth=Math.max(.5,zoom*.009);ctx.strokeRect(-a/2,-b/2,a-1,b-1);
  ctx.restore();
 }
 const current=bricks[Math.min(count,bricks.length-1)];
 const [px,py]=toScreen(current.x,current.y);
 const scale=Math.max(.42,Math.min(1.22,zoom/82));
 ctx.save();ctx.translate(px,py-zoom*.23);ctx.scale(scale,scale);
 // Worker with helmet, holding a brick when actively building. Ends construction once wall is finished.
 ctx.fillStyle='#28322c88';ctx.beginPath();ctx.ellipse(0,17,14,4,0,0,7);ctx.fill();
 ctx.fillStyle='#313a35';ctx.fillRect(-10,10,7,9);ctx.fillRect(5,10,7,9);
 ctx.fillStyle=playerColor;ctx.beginPath();ctx.roundRect(-12,-7,26,19,4);ctx.fill();
 ctx.fillStyle='#f1c99b';ctx.beginPath();ctx.arc(1,-15,8,0,7);ctx.fill();
 ctx.fillStyle='#f3c646';ctx.beginPath();ctx.arc(1,-19,10,Math.PI,0);ctx.fill();ctx.fillRect(-11,-20,24,3);
 ctx.strokeStyle='#e4ae80';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();
 ctx.moveTo(-8,-2);ctx.lineTo(-14,7);ctx.moveTo(9,-2);ctx.lineTo(18,-7);ctx.stroke();
 if(count<bricks.length){ctx.fillStyle='#be7150';ctx.fillRect(13,-11,11,7);}
 ctx.restore();
}