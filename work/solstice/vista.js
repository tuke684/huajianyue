// 每个停靠点以不同的角度取景。参数是相对岛心的方位、水平距离、相对高度、所望高度和横向留白。
const vistas={
 ring:[-.135,66,17,17,.128],town:[-.34,103,22,9,.117],
 arch:[.135,68,10,9,.021],castle:[.52,162,41,44,-.195],
 falls:[-.31,194,-18,-27,.08],crystals:[.39,91,19,13,.153],
 tower:[-.48,126,27,26,-.191],snow:[-.36,126,32,21,-.124],
 whale:[.267,115,21,23,-.058],mill:[-.442,103,17,15,.143],
 lotus:[.251,59,14,5,.128],gate:[.179,76,11,7,.056],
 mushroom:[.38,78,15,8,-.105],crescent:[-.273,93,17,22,-.146],
 orbit:[.412,80,23,18,.151],pagoda:[.57,128,29,24,-.124],
 bells:[-.31,65,13,8,-.081],ruins:[.471,97,22,10,.138],
 rainbow:[-.261,91,11,16,-.134]
};
function vista(b){
 const [a,d,h,v,side]=vistas[b.type]||[.3,1.21*b.r,16,10,.086];
 b.beacon=V(b.x+d*sin(a),b.base+b.h+h,b.z-d*cos(a));
 b.azimuth=pi-a;b.side=side;
 b.lookYaw=pi-a+side;b.lookPitch=Math.atan2(v-h-1.15,d)-.112;
 if(!b.i){b.beacon.set(0,3.5,0);b.lookYaw=0;b.lookPitch=-.056}
}

function pictureAngle(b){
 if(!b.i)return homeYaw();
 const margin=ease(.43,1.12,innerWidth/innerHeight);
 return b.azimuth+b.side*(.227+.773*margin)
}
