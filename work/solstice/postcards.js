// 没有 WebGL 2 时，保留六幅在这个 3D 世界中实地取景的照片。
let inAlbum=false;
function openPostcards(error){
 if(inAlbum)return;
 inAlbum=true;
 if(error&&error.type!=='webglcontextlost')console.warn('转为离线风景相册',error.message||error);
 const frames=POSTCARD_DATA;
 for(const selector of ['main','aside','#view','#boot','#hiddenTip']){
  const node=document.querySelector(selector);if(node)node.hidden=true
 }
 document.body.classList.remove('landscape');
 const root=document.createElement('div');root.id='postcards';
 root.innerHTML='<img alt=""><div id="postMessage">当前无法开启 3D，已切换到风景相册</div><div id="postTools"><button aria-label="上一张">‹</button><div aria-live="polite"></div><button aria-label="下一张">›</button></div>';
 document.body.append(root);
 const pic=root.querySelector('img'),[prev,next]=root.querySelectorAll('button'),caption=root.querySelector('#postTools div');
 let index=0,start=null;
 function change(step){
  index=(index+step+frames.length)%frames.length;
  const [name,url,position]=frames[index];
  pic.src=url;pic.alt=name;pic.style.objectPosition=position+'% center';
  caption.textContent=name+'　'+(index+1)+' / '+frames.length
 }
 change(0);prev.onclick=()=>change(-1);next.onclick=()=>change(1);
 pic.onpointerdown=e=>{start=e.clientX;pic.setPointerCapture(e.pointerId)};
 pic.onpointerup=e=>{
  if(start===null)return;
  const d=e.clientX-start;start=null;
  if(Math.abs(d)>32)change(d<0?1:-1);
  else root.classList.toggle('quiet')
 };
 pic.draggable=false;pic.onpointercancel=()=>{start=null};
 document.addEventListener('keydown',e=>{
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();change(e.code==='ArrowLeft'?-1:1)}
  if(e.code==='Escape'||e.code==='Tab')root.classList.remove('quiet');
  e.stopImmediatePropagation()
 },true)
}
document.getElementById('view').addEventListener('webglcontextlost',openPostcards);
