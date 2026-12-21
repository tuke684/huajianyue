function joinParts(parent){
 const pile=new Map();
 for(let a of parent.children){
  if(!a.isMesh||!a.geometry.index||!a.geometry.attributes.color)continue;
  if(!pile.has(a.material))pile.set(a.material,[]);pile.get(a.material).push(a)
 }
 for(let [mat,list] of pile){
  if(list.length<2)continue;
  const p=[],c=[],f=[];
  for(const mesh of list){
   const start=p.length/3;mesh.updateMatrix();
   const geo=mesh.geometry;geo.applyMatrix4(mesh.matrix);
   for(let v of geo.attributes.position.array)p.push(v);
   for(let v of geo.attributes.color.array)c.push(v);
   for(let v of geo.index.array)f.push(start+v);
   parent.remove(mesh);geo.dispose()
  }
  const g=geometry(p,c,f);g.computeVertexNormals();add(new T.Mesh(g,mat),parent)
 }
}

