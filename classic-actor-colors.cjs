'use strict';
// Patch the classic client after the archived source is expanded by Render.
const fs=require('node:fs');
const path='public/app.js';
let js=fs.readFileSync(path,'utf8');
function replace(before,after){
 if(js.indexOf(before)<0||js.indexOf(before)!==js.lastIndexOf(before))throw Error('Missing or ambiguous classic canvas anchor');
 js=js.replace(before,after);
}
replace("    // Blue tractor, dark sturdy wheels, yellow headlight, owner's pennant.",
        "    // Tractor body, cabin and pennant use the same owner's color.");
replace("ctx.fillStyle='#125bb7';ctx.strokeStyle='#104377';ctx.lineWidth=1.5;",
        "ctx.fillStyle=playerColor;ctx.strokeStyle='#26352d';ctx.lineWidth=1.5;");
replace("ctx.fillStyle='#266fcc';ctx.beginPath();ctx.roundRect(-6,-20,17,14,3);ctx.fill();ctx.stroke();",
        "ctx.fillStyle=playerColor;ctx.beginPath();ctx.roundRect(-6,-20,17,14,3);ctx.fill();ctx.stroke();");
replace('function scheduleDraw(){',`function drawMonk(ctx,color,x,y,size){
 ctx.save();ctx.translate(x,y);
 const scale=Math.min(1.7,size/20);ctx.scale(scale,scale);
 ctx.fillStyle='#26362975';ctx.beginPath();ctx.ellipse(0,7,9,3,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=color;ctx.strokeStyle='#302920';ctx.lineWidth=1.2;ctx.lineJoin='round';
 // Floor-length robe with a hood. Position the monk by the monastery doorway.
 ctx.beginPath();ctx.moveTo(-4,-6);ctx.quadraticCurveTo(-7,-3,-9,7);
 ctx.quadraticCurveTo(0,9,9,7);ctx.quadraticCurveTo(7,-3,4,-6);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(-5,-4);ctx.quadraticCurveTo(-7,-8,-4,-11);
 ctx.quadraticCurveTo(0,-15,4,-11);ctx.quadraticCurveTo(7,-8,5,-4);
 ctx.quadraticCurveTo(0,-1,-5,-4);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#f0cca0';ctx.beginPath();ctx.ellipse(0,-7.2,2.7,3.3,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#f2d896';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(-5.3,2.8);
 ctx.quadraticCurveTo(0,4.2,5.3,2.8);ctx.stroke();
 ctx.fillStyle='#e7d0a4';ctx.strokeStyle='#59402f';ctx.lineWidth=.85;
 ctx.beginPath();ctx.roundRect(-3.3,-1.7,6.6,5.2,.7);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(0,-1.2);ctx.lineTo(0,2.8);ctx.stroke();
 ctx.restore();
}
function scheduleDraw(){`);
replace("if(p.meeple.type==='monastery')drawMeeple(ctx,who?.color||'#eee',p.meeple.type,px+s*fx/100,py+s*fy/100,Math.max(14,s*.30));",
        "if(p.meeple.type==='monastery')drawMonk(ctx,who?.color||'#dab77b',px+s*fx/100,py+s*(fy+12)/100,Math.max(14,s*.32));");
fs.writeFileSync(path,js);
