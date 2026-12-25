(() => {
 'use strict';
 const $=id=>document.getElementById(id), {PI,sin,cos,abs,atan2}=Math, TAU=2*PI;
 const stage=$('panorama'),castCanvas=$('cast'),air=$('air'),wheel=$('wheel');
 const handle=$('handle'),paper=$('paper'),guide=$('guide'),sound=$('sound');
 const themes=Array.from(document.querySelectorAll('.themes button')), skies=Array.from(document.querySelectorAll('.night'));
 const audio=new FarewellMusic(clearAudioHint),brush=wheel.getContext('2d'),ink=air.getContext('2d');
 const turnHint=guide.textContent;
 let audioTimer=0;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const station=new Metro(motion),pad=$('duang'),chapter=$('chapter');
 const bridgeDescription=$('stage').getAttribute('aria-label'),bridgeKeys=$('keys').textContent;
 const stationHint='按一下，挥挥手';
 let finger=null,actionKey=null;
 const INITIAL=-.68, BEATS_PER_TURN=2;
 let cast,theme=1,turn=INITIAL,beats=0,drag=null,held=null,spin=0,pending=0,prevTime=0,frameId=0;
 const campus=new Campus(audio,wake,stop,rewind);
 let classroomRequested=false;
 let lastDirection=1;
 const room=new Classroom(audio,wake,stop,()=>{
   turn=INITIAL;beats=0;lastDirection=1;resize();
 },(dt,now)=>{
   move(lastDirection*normalSpeed()*TAU*dt,now,now-dt*1000,true);
   paint();
 });
 let bridgeBeat=0,bridgeTurn=INITIAL,halfTurn=INITIAL;
 let snow=[],stars=[],seed=548;
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for (let n=0;n<128;n++)snow.push([roll()*2117,roll()*711,roll()*2+.92,roll()*TAU]);
 for (let n=0;n<46;n++)stars.push([15+roll()*2080,10+roll()*235,roll()*1.45+.65,roll()*TAU]);
 function weather(){
   ink.clearRect(0,0,2117,743);
   if(motion.matches)return;
   const flakes=theme===1,time=beats;
   ink.fillStyle=flakes?'#fffbfc':'#fff2cf';
   for(const [x,y,r,k] of (flakes?snow:stars)){
     const tx=flakes?(x+2117+time*7+17*sin(time*.63+k))%2117:x;
     const ty=flakes?(y+time*(4+5*r))%711:y;
     if(!flakes&&Math.abs(tx-1059)<230)continue;
     ink.globalAlpha=flakes?(.56+.24*sin(time+k))*(1-Math.max(0,(ty-632)/80)):.48+.42*sin(time*1.3+k);
     ink.beginPath();ink.ellipse(tx,ty,r,r*(flakes?1.21:1),.5,0,TAU);ink.fill();
   }
   ink.globalAlpha=1;
 }
 function dial(){
   const b=brush,dark=room.active&&room.night;
   b.clearRect(0,0,320,320);b.lineCap='round';
   const p=room.active?room.progress:campus.active?beats/campus.total:(beats%audio.lengthBeats)/audio.lengthBeats;
   b.save();b.translate(160,160);
   // A broken pencil circle, with the first note at twelve o'clock.
   b.strokeStyle=dark?'#ffffff95':'#b6a699aa';b.lineWidth=1.1;b.setLineDash([3.8,6.7,3.4,7.5]);
   b.beginPath();b.ellipse(0,0,108,108.7,-.077,0,TAU);b.stroke();
   b.setLineDash([]);
   if(p>0){
     b.strokeStyle=dark?'#fff':campus.active?'#b55636':['#525f85','#947444'][theme];
     b.lineWidth=dark?2.4:1.55;b.beginPath();b.arc(0,0,108,-PI/2,TAU*p-PI/2);b.stroke();
     b.fillStyle=b.strokeStyle;b.beginPath();b.arc(108*sin(TAU*p),-108*cos(TAU*p),2.45,0,TAU);b.fill();
   }else{
     b.strokeStyle=dark?'#fff':'#9c7c67';b.lineWidth=1.55;b.lineJoin='round';
     b.stroke(new Path2D('M-110 -51Q-97 -87 -60 -104 M-67 -106L-58 -105L-63 -95 M-108 -58Q-89 -92 -66 -101'));
   }
   b.restore();
   window.drawCrank(b,turn);
 }
 function paint(){
   if(station.active)return;
   if(room.active){if(room.winding)dial();return}
   if(campus.active){campus.draw(beats);dial();return}
   if(cast)cast.paint(beats);
   weather();dial();
 }
 function resize(){
   if(station.active){station.resize();return}
   const dpr=Math.min(3,window.devicePixelRatio||1);
   let size=Math.max(560,Math.round(wheel.clientWidth*dpr));
   // The crank has an absolute square layout, independent of the canvas buffer.
   wheel.width=wheel.height=size;brush.setTransform(size/320,0,0,size/320,0,0);
   if(cast&&!campus.active&&!room.active)cast.resize(stage.clientWidth/stage.clientHeight/(2117/743));
   paint();
 }
 function scene(n){
   if(station.active||campus.active||room.active)return;
   theme=n;
   themes.forEach((button,i)=>{
     button.setAttribute('aria-pressed',String(i===n));
     skies[i].classList.toggle('active',i===n);
     skies[i].setAttribute('aria-hidden',String(i!==n));
   });
   $('edition').textContent=themes[n].getAttribute('aria-label');
   if(cast)cast.setScene(n);
   paint();
 }
 // A ratchet lets both directions play the score forward. Measure path length
 // in radians, not frames or raw pixels. One 90-degree turn advances an eighth.
 const normalSpeed=()=>room.active&&room.night?80/(60*BEATS_PER_TURN):.725;
 function move(radians,stamp,begin,coasting=false){
   if(!radians||!Number.isFinite(radians)||station.active||(campus.active&&campus.locked))return;
   const prior=beats;
   const increase=abs(radians)*BEATS_PER_TURN/TAU;
   if(room.active){
     if(!room.winding)return;
     lastDirection=Math.sign(radians);
     const amount=room.advance(increase,stamp,begin,coasting);
     turn=(turn+lastDirection*amount*TAU/BEATS_PER_TURN)%TAU;
     beats=room.beats;
     return;
   }
   if(campus.active){
     beats=prior+increase>=campus.end-1e-7?campus.end:prior+increase;
     turn=(turn+Math.sign(radians)*(beats-prior)*TAU/BEATS_PER_TURN)%TAU;
     audio.campusAdvance(prior,beats,campus.score);
     if(beats===campus.end){
       if(!campus.summer)halfTurn=turn;
       campus.limit();paint();
     }
   }else{
     turn=(turn+radians)%TAU;
     beats+=increase;
     audio.advance(prior,beats);
   }
   if(prior===(campus.active?campus.start:0))paper.classList.add('played');
 }
 function clearAudioHint(){
   clearTimeout(audioTimer);
   if(paper.classList.contains('audio-help')){
     paper.classList.remove('audio-help');
     guide.textContent=room.active?room.hint:campus.active?campus.hint:station.active?stationHint:turnHint;
   }
 }
 function checkAudio(){
   if(audio.muted||document.hidden||audio.ctx?.state==='running')return;
   guide.textContent=window.AudioContext||window.webkitAudioContext
     ? (station.active?'轻点红钮，开启声音':'轻点手柄，开启声音') : '请用系统浏览器打开';
   paper.classList.add('audio-help');
 }
 function wake(){
   if(audio.muted)return;
   // A blocked resume may reject or stay pending. Keep animation independent.
   clearTimeout(audioTimer);
   audioTimer=setTimeout(checkAudio,550);
   try{audio.unlock()?.catch(checkAudio)}catch{checkAudio()}
 }
 function retryOnRelease(){
   if(audio.ctx?.state!=='running')wake();
 }
 function run(){
   if(!frameId){prevTime=performance.now();frameId=requestAnimationFrame(tick)}
 }
 function tick(now){
   frameId=0;
   const begin=prevTime,dt=Math.max(0,Math.min(.055,(now-begin)/1000));prevTime=now;
   if(held!==null)move(dt*TAU*held.speed,now,begin);
   if(pending){
     const step=Math.sign(pending)*Math.min(abs(pending),dt*TAU*spin);
     pending-=step;move(step,now,begin);
   }
   paint();
   if(held!==null||pending)frameId=requestAnimationFrame(tick);
 }
 function angle(e){
   const rect=handle.getBoundingClientRect();
   const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
   return Math.hypot(x,y)<rect.width*.095?null:atan2(y,x);
 }
 function trace(e){
   if(!drag||drag.id!==e.pointerId)return;
   const a=angle(e);
   if(a!==null&&drag.last!==null){
     const raw=a-drag.last;
     const d=atan2(sin(raw),cos(raw));
     if(!drag.started){
       drag.slack+=d;
       if(abs(drag.slack)>.024){drag.started=true;move(drag.slack,e.timeStamp,drag.begin);run()}
     }else{move(d,e.timeStamp);run()}
   }
   if(drag)drag.last=a;
 }
 function release(){
   const id=drag?.id;
   drag=null;handle.classList.remove('dragging');
   if(id!=null&&handle.hasPointerCapture(id))handle.releasePointerCapture(id);
 }
 function stop(){
   release();held=null;pending=0;
   cancelAnimationFrame(frameId);frameId=0;
   finger=null;actionKey=null;
   if(station.active)station.release();
 }
 function rewind(){
   stop();clearAudioHint();audio.reset();paper.classList.remove('played');
   if(room.active){room.init(true);return}
   if(station.active){station.reset();return}
   if(campus.active){
     campus.begin();beats=campus.start;turn=campus.summer?halfTurn:INITIAL;paint();return;
   }
   beats=0;turn=INITIAL;paint();
 }
 function mute(){
   audio.mute(!audio.muted);
   sound.setAttribute('aria-pressed',String(audio.muted));
   sound.title=(audio.muted?'打开声音':'静音')+'（M）';
   if(audio.muted)clearAudioHint();else wake();
   if(room.active)room.soundChanged();
 }

 function changeChapter(){
   stop();audio.reset();clearAudioHint();station.reset();
   if($('game').dataset.chapter==='bridge'){bridgeBeat=beats;bridgeTurn=turn}
   const key=location.hash.slice(1);
   room.close();
   const page=key==='epilogue'?'classroom':['metro','bridge','summer','classroom','graduation'].includes(key)?key:'bridge';
   const subway=page==='metro',camp=page==='graduation'||page==='summer';
   $('game').dataset.chapter=page;$('game').classList.toggle('campus',camp);
   station.setActive(subway);
   if(page==='classroom'){
     campus.leave();turn=INITIAL;beats=0;
     document.title='+54ever · 一教';
     $('stage').setAttribute('aria-label','一教的夜晚，五位朋友的合奏');
     $('keys').textContent='轻点画面或按空格继续对话。填完和弦后，拖动手柄或按住空格上发条。';
     if(key==='epilogue')document.title='+54ever · 片尾';
     room.init(classroomRequested,key==='epilogue');classroomRequested=false;
     return;
   }
   if(camp){
     campus.enter(page);beats=campus.start;turn=campus.summer?halfTurn:INITIAL;
     const title=campus.summer?'夏天':'毕业照';
     document.title='+54ever · '+title;
     $('stage').setAttribute('aria-label','中国传媒大学，三文鱼、三三得九'+(campus.summer?'、roc 和 alt':'和 roc')+' 站在写着「这里是这里，也是那里」的石头前。'+(campus.summer?'roc 穿正装，alt 穿紫色飘带学士服。四人接力抛一顶紫穗学士帽。':'三位毕业生戴着学位帽。'));
     $('keys').textContent=campus.summer?'按住空格继续演奏，Shift 加速。下拉学士帽，松手抛起。向右下拉传给左边的人，向左下拉传给右边的人。也可点击摘帽，按左右方向键选人，按住下方向键蓄力，松开抛帽。轻点可戴回。按 C 拍照。曲终后点击一教。':'按住空格转动，Shift 加速。进度到一半后可按 C 拍照，点击学士帽后向下拉动，松手抛帽。';
     chapter.querySelector('span').textContent=campus.summer?'毕业照':'地铁站';
     chapter.title=campus.summer?'回到毕业照':'回到地铁站';
     paper.classList.remove('played');resize();return;
   }
   campus.leave();beats=bridgeBeat;turn=bridgeTurn;
   document.title='+54ever · '+(subway?'地铁站':'天桥送别');
   $('stage').setAttribute('aria-label',subway?
     '地铁站里，alt 微笑着在胸前挥手。三文鱼左手竖握手机录像，右手和 roc 一起高高挥动。身后不时有乘客经过。':bridgeDescription);
   $('keys').textContent=subway?'轻点红钮，或按空格、回车。每次唱一个《友谊地久天长》的音，手从中间向左、回中、向右、再回中。':bridgeKeys;
   chapter.querySelector('span').textContent=subway?'天桥送别':'地铁站';
   chapter.title=subway?'回到天桥送别':'前往地铁站';
   guide.textContent=subway?stationHint:turnHint;
   paper.classList.toggle('played',!subway&&beats>0);
   resize();
 }
 chapter.addEventListener('click',()=>{location.hash=campus.active&&campus.summer?'graduation':station.active?'bridge':'metro'});
 $('graduationLink').onclick=()=>location.hash='graduation';
 $('classLink').onclick=()=>{wake();classroomRequested=true;location.hash='classroom'};
 // Swap the canvas and controls only while the outgoing image is covered.
 // Keep audio unlock in the original input handler, including mobile Safari.
 const veil=document.createElement('div');
 veil.setAttribute('aria-hidden','true');
 veil.style.cssText='position:fixed;inset:0;z-index:9999;background:#fff;opacity:0;pointer-events:none';
 document.body.append(veil);
 let switching=false,revision=0;
 async function turnPage(){
   const ticket=++revision,opacity=getComputedStyle(veil).opacity;
   stop();switching=true;
   veil.getAnimations?.().forEach(a=>a.cancel());
   veil.style.pointerEvents='auto';
   const fade=async(from,to,ms)=>{
     veil.style.opacity=to;
     if(document.hidden||motion.matches||!veil.animate)return;
     await veil.animate([{opacity:from},{opacity:to}],{duration:ms,easing:'ease-in-out'}).finished.catch(()=>{});
   };
   await fade(opacity,1,190);
   if(ticket!==revision)return;
   changeChapter();switching=false;veil.style.pointerEvents='none';
   await fade(1,0,295);
 }
 addEventListener('hashchange',turnPage);
 function strike(){
   wake();
   audio.chorus(station.index);
   station.hit();
   paper.classList.add('played');
 }
 pad.addEventListener('pointerdown',e=>{
   if(!station.active||e.button!==0||finger!==null||actionKey!==null)return;
   e.preventDefault();
   finger=e.pointerId;
   pad.setPointerCapture(finger);
   station.down=true;
   strike();
 });
 function lift(e){
   if(finger!==e.pointerId)return;
   finger=null;
   station.release();
   if(e.type==='pointerup')retryOnRelease();
 }
 for(const name of ['pointerup','lostpointercapture','pointercancel'])pad.addEventListener(name,lift);
 pad.addEventListener('touchend',retryOnRelease,{passive:true});
 pad.addEventListener('click',e=>{
   // Pointer presses already fired on contact. A switch device or assistive
   // technology can send a click without preceding pointer events.
   if(!station.active)return;
   if(e.detail===0&&!e.pointerType&&!actionKey&&finger===null)strike();
   else retryOnRelease();
 });
 handle.addEventListener('pointerdown',e=>{
   if(drag||e.button!==0||handle.disabled)return;
   e.preventDefault();wake();held=null;pending=0;
   drag={id:e.pointerId,last:angle(e),begin:e.timeStamp,started:false,slack:0,x:e.clientX,y:e.clientY};
   handle.setPointerCapture(e.pointerId);
   handle.classList.add('dragging');
 });
 handle.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   // Additional samples keep fast mouse turns continuous across the ±π seam.
   const samples=e.getCoalescedEvents?.();
   if(samples?.length)for(const s of samples)trace(s);
   trace(e);
 });
 handle.addEventListener('pointerup',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   retryOnRelease();
   trace(e);
   if(!drag)return;
   const tap=!drag.started && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6;
   release();
   if(tap){pending=PI*.5;spin=.72;run()}
 });
 for (const name of ['lostpointercapture','pointercancel'])handle.addEventListener(name,e=>{if(drag?.id===e.pointerId)release()});
 // WebKit and embedded browsers differ on which release event unlocks audio.
 // Only pointerup moves the crank. Subsequent touch/click events can retry
 // audio without stepping the score a second time.
 handle.addEventListener('touchend',retryOnRelease,{passive:true});
 handle.addEventListener('click',e=>{
   if(e.detail===0&&!held&&!drag){wake();pending=PI*.5;spin=.72;run()}
   else retryOnRelease();
 });
 handle.addEventListener('wheel',e=>{
   e.preventDefault();
   if(drag||held||handle.disabled)return;
   wake();
   const delta=(abs(e.deltaY)>abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode?20:1);
   pending=Math.max(-PI*1.5,Math.min(PI*1.5,pending+delta*.016));spin=1.4;run();
 },{passive:false});
 const playKeys=['Space','ArrowLeft','ArrowRight'];
 document.addEventListener('keydown',e=>{
   if(switching||e.altKey||e.ctrlKey||e.metaKey||InstantPrint.active||campus.shot)return;
   if(room.active&&!room.winding){
     if(!['clean','ready','letter','puzzle'].includes(room.phase)&&!e.repeat){
       if(e.code==='KeyM')mute();
       if(e.code==='KeyR')rewind();
       if(e.code==='Space'&&room.waiting){e.preventDefault();room.nextLine()}
     }
     return;
   }
   if(campus.active){
     if(e.code==='KeyC'&&!e.repeat){campus.snap();return}
     if(e.code==='KeyR'&&!e.repeat){rewind();return}
     if(e.code==='KeyM'&&!e.repeat){mute();return}
     if(campus.locked){
       if(e.code==='Space'&&e.target===handle)e.preventDefault();
       return;
     }
   }
   if(station.active){
     if(e.code==='Space'||e.key==='Enter'){
       if(e.target.closest('button')&&e.target!==pad&&e.target.matches(':focus-visible'))return;
       e.preventDefault();
       if(!e.repeat&&finger===null&&!actionKey){
         actionKey=e.code;station.down=true;strike();
       }
     }else if(!e.repeat){
       if(e.code==='KeyM')mute();
       if(e.code==='KeyR')rewind();
     }
     return;
   }
   if(e.code==='ShiftLeft'||e.code==='ShiftRight'){if(held)held.speed=Math.sign(held.speed)*1.25;return}
   if(playKeys.includes(e.code)){
     if(e.code==='Space'&&e.target.closest('button')&&e.target!==handle&&e.target.matches(':focus-visible'))return;
     e.preventDefault();if(drag||e.repeat||held)return;
     wake();pending=0;
     held={key:e.code,speed:(e.code==='ArrowLeft'?-1:1)*(e.shiftKey?1.25:normalSpeed())};
     run();
   }else if(!e.repeat){
     if(e.key==='1'||e.key==='2')scene(Number(e.key)-1);
     if(e.code==='KeyM')mute();
     if(e.code==='KeyR')rewind();
   }
 });
 document.addEventListener('keyup',e=>{
   if(actionKey===e.code){e.preventDefault();actionKey=null;station.release();retryOnRelease();return}
   if(!held)return;
   if(e.key==='Shift')held.speed=Math.sign(held.speed)*normalSpeed();
   if(held.key===e.code){held=null;e.preventDefault()}
 });
 addEventListener('blur',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();clearAudioHint();audio.reset();station.settle()}});
 themes.forEach((b,i)=>b.addEventListener('click',()=>scene(i)));
 sound.onclick=mute;$('rewind').onclick=rewind;
 addEventListener('resize',resize);
 const atlas=new Image();
 atlas.src='art-straight.png';
 const bridgeReady=atlas.decode().then(()=>{
   cast=new BridgeCast(castCanvas,atlas);
   cast.setScene(theme);resize();
 });
 changeChapter();
 Promise.all([bridgeReady,station.ready,campus.art.ready]).then(()=>document.documentElement.classList.add('ready'));
})();
