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
console.log('Замки и дороги: исходники распакованы и проверены.');
