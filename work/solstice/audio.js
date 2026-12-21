// 声音由浏览器实时合成，由听者主动开启。
let ac,master,echo,music=false,melodyTimer,suspendTimer,bar=0,when=0;
function audioSetup(){
 ac=new (window.AudioContext||window.webkitAudioContext)();
 master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
 echo=ac.createDelay(2);echo.delayTime.value=.83;
 const feedback=ac.createGain();feedback.gain.value=.25;echo.connect(feedback);feedback.connect(echo);feedback.connect(master);
 const noise=ac.createBuffer(2,ac.sampleRate*9,ac.sampleRate);
 for(let c=0;c<2;c++){
  let b=0;const data=noise.getChannelData(c);
  for(let n=0;n<data.length;n++){b=b*.987+random(-.018,.018);data[n]=b}
 }
 const air=ac.createBufferSource();air.buffer=noise;air.loop=true;
 const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=630;
 const wind=ac.createGain();wind.gain.value=.15;
 const lfo=ac.createOscillator(),amount=ac.createGain();
 lfo.frequency.value=.071;amount.gain.value=.05;lfo.connect(amount);amount.connect(wind.gain);
 air.connect(lp);lp.connect(wind);wind.connect(master);lfo.start();air.start()
}
function chime(note,at,len,volume,attack=.032){
 if(!music||!ac)return;
 const freq=440*2**((note-69)/12);
 for(const [ratio,amp,duration] of [[1,1,len],[2.002,.19,len*.67],[3.005,.06,len*.34]]){
  const voice=ac.createOscillator(),g=ac.createGain();voice.frequency.value=freq*ratio;
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(amp*volume,at+attack);
  g.gain.exponentialRampToValueAtTime(.00001,at+attack+duration);
  voice.connect(g);g.connect(master);g.connect(echo);voice.start(at);voice.stop(at+attack+duration+.06)
 }
}
const score=[
 [50,57,74,78,81, null,78],[45,52,76,null,73,69,null],
 [47,54,71,74,78, null,81],[43,50,79,78,74,null,null],
 [50,57,69,74,76, null,78],[45,52,81,null,76,73,null],
 [43,50,71,74,81, null,79],[50,57,78,76,74,null,null]
];
function arrange(){
 if(!music||document.hidden)return;
 const beat=1.14;
 if(when<ac.currentTime)when=ac.currentTime+.12;
 if(when>ac.currentTime+.6)return;
 const [bass,fifth,...notes]=score[bar++%score.length];
 chime(bass,when,9,.108,.31);chime(fifth,when+beat*.47,7,.064,.29);
 notes.forEach((note,i)=>{if(note)chime(note,when+beat*[.06,1,1.52,2,3.02][i],4.9,i===0?.065:.045,.064)});
 when+=beat*4
}
function label(button,value,a,b){
 button.setAttribute('aria-label',value?b:a);
 button.children[0].toggleAttribute('hidden',value);
 button.children[1].toggleAttribute('hidden',!value)
}
const sound=$('#sound'),full=$('#full');
if(!(window.AudioContext||window.webkitAudioContext))sound.hidden=true;
sound.onclick=()=>{
 if(!ac)audioSetup();
 music=!music;clearInterval(melodyTimer);clearTimeout(suspendTimer);
 const now=ac.currentTime;master.gain.cancelScheduledValues(now);
 master.gain.setTargetAtTime(music?.54:0,now,music?.32:.09);
 if(music){ac.resume();arrange();melodyTimer=setInterval(arrange,300)}
 else suspendTimer=setTimeout(()=>ac.suspend(),570);
 label(sound,music,'开启音乐','关闭音乐');sound.setAttribute('aria-pressed',music)
};
