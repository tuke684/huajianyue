
const $=s=>document.querySelector(s),canvas=$('#view'),pi=Math.PI,TAU=pi*2,{sin,cos,hypot,abs,min,max,sqrt}=Math,
 V=(...a)=>new T.Vector3(...a),color=c=>new T.Color(c),clamp=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
let seed=824;
function random(a=0,b=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
const pick=arr=>arr[Math.floor(random()*arr.length)];
let renderer;
const gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance',alpha:false});
if(!gl){openPostcards();return}
renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false,powerPreference:'high-performance'});
const world=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.11,6100);
const add=(obj,parent=world)=>{parent.add(obj);return obj},group=(parent=world)=>add(new T.Group(),parent);
world.fog=new T.FogExp2(0x859aba,.00186);
const hemi=add(new T.HemisphereLight(0xfff1ff,0xffa2ae,1.83));
const sun=add(new T.DirectionalLight(0xffdfa6,2.07));sun.position.set(118,91,-216);
const fill=add(new T.DirectionalLight(0xb6ccff,1.05));fill.position.set(-50,55,130);
const tex=(size,paint)=>{const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);return new T.CanvasTexture(c)};
const noise=tex(512,(c,n)=>{let d=c.createImageData(n,n);for(let i=0;i<d.data.length;i+=4){d.data[i]=random(0,256);d.data[i+1]=random(0,256);d.data[i+2]=random(0,256);d.data[i+3]=255}c.putImageData(d,0,0)});
noise.wrapS=noise.wrapT=T.RepeatWrapping;
const glow=tex(128,(c,n)=>{const g=c.createRadialGradient(64,64,0,64,64,64);[ [0,1],[.08,.93],[.19,.5],[.39,.19],[.67,.066],[1,0]].forEach(([k,v])=>g.addColorStop(k,'rgba(255,255,255,'+v+')'));c.fillStyle=g;c.fillRect(0,0,n,n)});
