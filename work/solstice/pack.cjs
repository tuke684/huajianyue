const fs=require('fs'), esbuild=require('esbuild');
process.chdir(__dirname);
fs.mkdirSync('check',{recursive:true});
const read=name=>fs.readFileSync(name,'utf8');
const modules=['base','core','efficiency','sky','spectrum','sea','stone','land','geography','plants','meadow','garden3','grove','trim','details','beach','marine','waterfalls','alpine','architecture','castle','drift','lanternTown','beacon','gardens','rainbow','celestial','enchantment','whale','vista','places','sylph','motes','audio','light','serenity','route','play'];
const body=modules.map(id=>'\n// ────── '+id+' ──────\n'+read(id+'.js')).join('\n;\n');
const keys=[...new Set([...body.matchAll(/\bT\.(\w+)/g)].map(m=>m[1]))];
const lib=esbuild.buildSync({stdin:{contents:'export {'+keys.join(',')+"} from 'three'",resolveDir:__dirname},bundle:true,format:'iife',globalName:'THREE',write:false,minify:true}).outputFiles[0].text;
const license=read('../node_modules/three/LICENSE');
const cards=[['初樱岸','shore',69],['星月海','nmoonlight',51],['云上城','4',39],['流灯镇','n2',51],['彩虹桥','rainbow',50],['月下秋千','nshore',32]]
 .map(([name,id,x])=>[name,'data:image/jpeg;base64,'+fs.readFileSync('art/cards/'+id+'.jpg').toString('base64'),x]);
const album=read('postcards.js').replace('POSTCARD_DATA',()=>JSON.stringify(cards));
const pics=Object.fromEntries(['sunset','night','flora','bloom','surfaces'].map(n=>[n,'data:image/png;base64,'+fs.readFileSync('art/'+n+'.png').toString('base64')]));
const code='/*\n'+license+'\n内置图像生成工具 image_gen · 本文件包含的素材提示词\n'+read('prompts.txt')+'\n*/\n'+lib+String.raw`
;`+album+String.raw`
;(async (T,resources)=>{
'use strict';
if(!window.WebGL2RenderingContext){openPostcards();return}
const assets={};
document.getElementById('boot').style.setProperty('--sky','url("'+resources.sunset+'")');
await Promise.all(Object.entries(resources).map(async([name,url])=>{
 const image=new Image();image.src=url;await image.decode();assets[name]=image;
}));
`+body+String.raw`
})(THREE,`+JSON.stringify(pics)+String.raw`).catch(openPostcards);`;
new Function(code);
fs.writeFileSync('stage.html',read('shell.html').replace('BUNDLE',()=>code.replace(/<\/script/gi,'<\\/script')));
fs.writeFileSync('check/source.js',body);
console.log('Build',Math.round(fs.statSync('stage.html').size/1024),'KiB');
