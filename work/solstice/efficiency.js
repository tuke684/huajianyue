// 划分近景、远景和倒影，细小木钉和窗框不进入数百米外的倒影。
function sizeOfPart(component){
 const m=component[0].elements;
 const u=hypot(m[0],m[1],m[2]),v=hypot(m[4],m[5],m[6]),w=hypot(m[8],m[9],m[10]);
 const large=max(u,v,w),small=min(u,v,w),middle=u+v+w-large-small;
 return .67*middle+.33*sqrt(middle*large)
}
function stageParts(m,shape,list,material){
 // 按投影尺寸排列，可直接裁去批次末尾的小物体。
 const weight=material===bright?1.954:1.;
 const ranked=list.map(pair=>[sizeOfPart(pair)*weight,pair]).sort((a,b)=>b[0]-a[0]);
 const parts=[0,0,0,0];
 ranked.forEach(([size,[mat,c]],i)=>{
  if(size>.174)parts[0]++;
  if(size>.48)parts[1]++;
  if(size>1.13)parts[2]++;
  if(size>.753)parts[3]++;
  m.setMatrixAt(i,mat);m.setColorAt(i,c)
 });
 if(shape==='branch'||shape==='spire')for(let i=0;i<parts.length;i++)parts[i]=ranked.filter(([z])=>z>.193+i*.067).length;
 if(currentSite?.type==='tower'&&['rod','disc','paper'].includes(shape))parts.fill(list.length);
 m.userData.counts=[list.length,...parts];m.userData.total=list.length;
}
const spriteFog=new T.ShaderMaterial({
 vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 uniforms:{aura:{value:glow},pixelScale:{value:521}},
 vertexShader:`attribute vec2 dimensions;uniform float pixelScale;varying vec3 shade;
 void main(){
  vec4 v=modelViewMatrix*vec4(position,1.);
  gl_PointSize=clamp(dimensions.x*pixelScale*projectionMatrix[1][1]/max(.1,-v.z),1.,191.);
  shade=color*dimensions.y*exp(-pow(v.z*.00186,2.));
  gl_Position=projectionMatrix*v;
 }`,
 fragmentShader:`varying vec3 shade;uniform sampler2D aura;void main(){
  gl_FragColor=vec4(shade,texture2D(aura,gl_PointCoord).a);
 }`
});
function compactSpots(parent){
 const p=[],dim=[],c=[],sprites=parent.children.filter(s=>s.isSprite);
 if(sprites.length<3)return;
 for(let item of sprites){
  p.push(...item.position.toArray());c.push(...item.material.color.toArray());
  dim.push(item.scale.x,item.material.opacity);parent.remove(item)
 }
 const g=geometry(p,c);
 g.setAttribute('dimensions',new T.Float32BufferAttribute(dim,2));
 const m=add(new T.Points(g,spriteFog),parent);
 m.onBeforeRender=(renderer,scene,camera)=>{spriteFog.uniforms.pixelScale.value=(renderer.getRenderTarget()?.height||canvas.height)*.5};
}
function simpleEarth(g,seg,N,under,stride){
 const indices=[],p=[],colors=[],src=g.attributes,samples=[];
 const append=(i)=>{
  samples.push(i);
  const q=i*3;for(let j=0;j<3;j++){
   p.push(src.position.array[q+j]);colors.push(src.color.array[q+j])
  }
 };
 const rows=[],cols=[];
 for(let j=0;j<N;j+=stride)rows.push(j);
 rows.push(N-1,N);for(let j=1;j<=under;j++)rows.push(N+j);
 for(let j=0;j<seg;j+=stride)cols.push(j);cols.push(seg);
 for(let j=0;j<rows.length;j++)for(let i=0;i<cols.length;i++){
  append(rows[j]*(seg+1)+cols[i]);
  const q=p.length/3-1,k=cols.length;
  if(i*j)indices.push(q-k-1,q,q-1,q-k-1,q-k,q)
 }
 const mesh=geometry(p,colors,indices);
 mesh.userData.samples=samples;
 mesh.computeVertexNormals();return mesh
}
const frustumCut=new T.Plane(V(0,1,0),.047),mirrorPlane=new T.Plane(),clipVec=new T.Vector4(),corner=new T.Vector4();
function waterFrustum(view){
 // 以水面本身作为虚拟相机的近裁剪面，两次绘制共用同一套材质程序。
 mirrorPlane.copy(frustumCut).applyMatrix4(view.matrixWorldInverse);
 clipVec.set(...mirrorPlane.normal.toArray(),mirrorPlane.constant);
 const P=view.projectionMatrix.elements;
 corner.set((Math.sign(clipVec.x)+P[8])/P[0],(Math.sign(clipVec.y)+P[9])/P[5],-1,(1.+P[10])/P[14]);
 if(clipVec.dot(corner)<=.01)return;
 clipVec.multiplyScalar(2./clipVec.dot(corner));
 P[2]=clipVec.x;P[6]=clipVec.y;P[10]=clipVec.z+1.;P[14]=clipVec.w;
 view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
}
function mirrorLod(){
 const hidden=[sky,water,fairy,petals,motes,trail],saved=[];
 for(let b of islands)if(b.group.visible){
  if(b.distance>707||b.type==='wild'&&b.distance>453){hidden.push(b.group);continue}
  for(const a of b.detail.children){
   if(a.userData.near||a===b.tufts||a.material===spriteFog)hidden.push(a)
  }
  for(let [o,,far] of b.lod){
   if(!o.visible||!o.isInstancedMesh||!o.userData.counts)continue;
   const keep=min(o.userData.counts[b.distance>b.r+58?4:1],o.count);
   if(!keep){hidden.push(o);continue}
   saved.push([o,o.count,o.geometry]);o.count=keep;
   if(far&&b.distance>b.r+27)o.geometry=far
  }
 }
 const state=hidden.map(m=>m.visible);
 hidden.forEach(o=>o.visible=false);
 return ()=>{
  for(let [o,n,g] of saved){o.count=n;o.geometry=g}
  hidden.forEach((m,i)=>m.visible=state[i])
 }
}
