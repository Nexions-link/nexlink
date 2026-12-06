// A prominent golden coat of arms marks city tiles with the scoring bonus.
// This is decorative and never affects scoring or game data.
function paintBonusShield(context, tile) {
 if(!tile.shield || !tile.cities.length) return;
 // Put the badge within the city art, following the city's rotated orientation.
 const [fx,fy]=featurePoint(tile,'city',0);
 const px=50+(fx-50)*1.23, py=50+(fy-50)*1.23;
 context.save();context.translate(px,py);
 // Bright, contrasting gold medallion. It reads even at the smallest board scale.
 const aura=context.createRadialGradient(0,0,5,0,0,22);
 aura.addColorStop(0,'#fff0a7');aura.addColorStop(.64,'#ffe596');
 aura.addColorStop(.80,'#ffd65e');aura.addColorStop(1,'#e69a10bb');
 context.shadowColor='#fff7bd';context.shadowBlur=6;
 context.fillStyle=aura;context.beginPath();context.arc(0,0,21,0,Math.PI*2);context.fill();
 context.shadowBlur=0;
 context.strokeStyle='#fff9d1';context.lineWidth=1.5;context.beginPath();context.arc(0,0,20,0,Math.PI*2);context.stroke();
 function outline(inset){
  const w=14-inset,top=-17+inset,waist=11-inset,bottom=19-inset;
  context.beginPath();context.moveTo(-w,top);context.lineTo(w,top);
  context.lineTo(w,waist-2);context.quadraticCurveTo(w,waist+6,0,bottom);
  context.quadraticCurveTo(-w,waist+6,-w,waist-2);context.closePath();
 }
 outline(0);context.fillStyle='#ffcf35';context.strokeStyle='#78400f';context.lineWidth=2.2;context.fill();context.stroke();
 outline(3);context.fillStyle='#225cb4';context.fill();
 // A red heraldic half and a large white + make the bonus unmistakable.
 context.save();outline(3);context.clip();context.fillStyle='#af3e3a';context.fillRect(0,-16,13,35);context.restore();
 context.strokeStyle='#ffeca3';context.lineWidth=1.1;outline(3);context.stroke();
 context.fillStyle='#fff9de';
 context.fillRect(-2.2,-11,4.4,22);context.fillRect(-10,-2.2,20,4.4);
 context.fillStyle='#fff6c1';for(const [x,y] of [[-17,-15],[17,-15],[-19,10],[19,10]]){
  context.beginPath();context.moveTo(x,y-2.7);context.lineTo(x+2.7,y);context.lineTo(x,y+2.7);context.lineTo(x-2.7,y);context.closePath();context.fill();
 }
 context.restore();
}
