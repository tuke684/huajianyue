function place(b){
 const {x,z,r,hue,type}=b,y=b.base+b.h;
 if(type==='sakura'){sakura(b);return}
 if(type==='ring'||type==='orbit')gateOfStars(b);
 if(type==='town')waterside(b);
 if(type==='pagoda')temple(b);
 if(type==='tower')lightTower(b);
 if(type==='castle')citadel(b);
 if(type==='arch')throughValley(b);
 if(type==='gate')vermilion(b);
 if(type==='bells')lilyBells(b);
 if(type==='ruins')lostCourt(b);
 if(type==='rainbow')archBridge(b);
 if(type==='crystals')crystals(b);
 if(type==='snow')snowyForest(b);
 if(type==='mushroom')glowGrove(b);
 if(type==='lotus')lotusFlowers(b);
 if(type==='crescent')moonCourt(b);
 if(type==='orbit')planets(b);
 if(type==='whale')whale(b);
 if(type==='mill')wheatFields(b);
 if(type==='falls')waterfallIsland(b);
}
function generate(b){
 seed=!b.i?581527788:(581527788+Math.imul(169096019,b.i))>>>0;
 currentSite=b;b.lod=[];
 groundGroup=b.group=group();detail=b.detail=group(groundGroup);blossoms=[];terrain(b);
 if(b.type!=='wild'){
  place(b);trims(b);field(b);meadow(b);
  vista(b);
  const jewel=b.jewel=group(groundGroup);jewel.position.copy(b.beacon);
  const gem=add(new T.Mesh(shapes.gem,new T.MeshBasicMaterial({color:0xffefb1})),jewel);gem.scale.set(1.1,2.2,1.1);
  halo(jewel,0,0,0,14,0xffbc43);halo(jewel,0,0,0,7,0xfff6ce);
  animated.push(t=>{jewel.position.y=b.beacon.y+.55*sin(2*t);jewel.rotation.y=t*.9})
 }
 forest(b);shingle(b);finish(groundGroup);compactSpots(detail);currentSite=null
}
for(const b of islands)generate(b);


gulls(-217,-271,41,67,10,1.49);gulls(-678,158,45,98,7,3.78);gulls(280,-589,36,90,10,5.427);gulls(756,-391,43,96,9,1.632);
