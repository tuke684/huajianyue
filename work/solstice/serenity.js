// 纯景模式保留镜头和飞行。轻触画面，即可叫回精灵与按钮。
let viewing=false,startTap=null;
function landscape(on){
 viewing=on;startTap=null;
 document.body.classList.toggle('landscape',on);
 $('#panorama').setAttribute('aria-pressed',on?'true':'false');
 $('#hiddenTip').hidden=!on;
 if(on)$('#panorama').blur();
 else sky.material.uniforms.watchFrom.value=-1;
 fairy.visible=!on;trail.visible=!on;
 for(const b of sites)b.jewel.visible=!on&&!found.has(b.i);
 counter=0
}
$('#panorama').onclick=()=>landscape(!viewing);
canvas.addEventListener('pointerup',e=>{
 if(startTap&&viewing&&startTap[2]===e.pointerId&&hypot(e.clientX-startTap[0],e.clientY-startTap[1])<6)landscape(false);
 startTap=null
});
canvas.addEventListener('pointercancel',()=>{startTap=null;drag=null});
