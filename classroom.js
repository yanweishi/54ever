// 一教。铃声、白场、合影、商量曲目、排练、收拾、关灯和落款。
// All timecodes within the performance are relative to 00:19 of the source.
(() => {
 'use strict';
 const $=id=>document.getElementById(id), game=$('game'),screen=$('rehearsal'),date=$('date');
 const handle=$('handle'),hint=$('guide'),overlay=$('class-overlay'),dark=$('blackout');
 const start=$('start-class'),tree=$('knit'),card=$('dedication');
 // Reserve the width of each phrase so the names don't reflow as we type.
 const text=[...$('letter').querySelectorAll('p > span')].map(el=>{
   const chars=Array.from(el.textContent),typed=document.createElement('span'),rest=document.createElement('span');
   rest.style.visibility='hidden';rest.setAttribute('aria-hidden','true');
   el.replaceChildren(typed,rest);return [typed,chars,rest];
 });
 const characters=text.reduce((n,[,line])=>n+line.length,0);
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),lerp=(a,b,t)=>a+(b-a)*clamp(t);
 const heads=[1003,1256,1506,1707,1891,765];
 const cast=['三文鱼','alt','纯汐','三三得九','roc','门外'];
 const script=[
   [1.05,-1,'','seated'],
   [2.15,4,'那我们弹个什么呢'],
   [1.72,3,'不知豆啊'],
   [2.42,0,'有什么大家都会的吗'],
   [3.7,1,'那我们就来弹个校园里有一排年轻的白杨吧'],
   [1.7,4,'诶你说对了'],
   [1.52,3,'诶你说对了'],
   [1.48,4,'欧式德'],
   [2.44,0,'所以第一个和弦是什么'],
   [3.06,3,'Re Mi So La So Mi Re'],
   [1.98,0,'','D'],
   [2.36,4,'朋友们，我来写一下吧']
 ];
 // On a line of dialogue the duration controls speaking, never dismissal.
 // Only settling into the seats and the D chord have fixed lengths.
 const centre=script.map(([,id,,action])=>action==='D'?1102:id<0?1485:heads[id]);
 const fade=.14;
 const bellDelay=2, dateAt=bellDelay+3, portraitAt=dateAt+3.52;
 // The door closes between 83.7% and 89.2% of the walk. Leave the crank
 // clearly visible until the player has turned another half revolution.
 const doorClosed=MusicRoom.doorClosed, fadeAt=doorClosed+1/HomeScore.beats;
 // Cue points are in the two supplied clips. Hold on a complete spoken
 // turn, never halfway through a musical count-in or the sung performance.
 const pauses={ring:[3],live:[60.31,62.46]};
 function decode(ctx,data){
   const s=atob(data.slice(data.indexOf(',')+1)),bytes=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i);
   return ctx.decodeAudioData(bytes.buffer);
 }
 const lines=[...date.querySelectorAll('path')];
 const lengths=lines.map(n=>n.getTotalLength());
 function writeDate(t){
   const move=ease((t-1.18)/.53);
   date.querySelector('svg').style.transform='translateX('+(-24*(1-move))+'%) rotate(-2deg)';
   lines.forEach((path,i)=>{
     const start=i<5?i*.234:1.67+(i-5)*.212;
     const draw=clamp((t-start)/.238);
     path.style.strokeDasharray=lengths[i]+1;
     path.style.strokeDashoffset=(1-draw)*(lengths[i]+1);
     path.style.opacity=draw===0?'0':'1';
   });
 }
 class Classroom{
   constructor(audio,wake,stop,redraw,coast){
     Object.assign(this,{audio,wake,stop,redraw,coast,active:false,loaded:false,buffers:{}});
     this.art=new MusicRoom(screen);
     this.art.ready.then(()=>{this.loaded=true});
     this.loop=now=>this.frame(now);
     start.onclick=()=>{this.wake();this.begin()};
     tree.onclick=()=>{this.wake();location.hash='bridge'};
     game.addEventListener('click',e=>{
       if(e.defaultPrevented||e.target.closest('button,a,input,select,textarea,[role="button"]'))return;
       this.nextLine();
     });
     document.addEventListener('visibilitychange',()=>{
       if(!this.active)return;
       this.last=performance.now();
       if(document.hidden)this.silence();
       else if(this.phase==='live'||this.phase==='ring'){this.wake();this.track()}
     });
   }
   nextLine(){
     if(!this.active||document.hidden||!this.waiting)return;
     this.waiting=false;delete game.dataset.next;
     if(this.phase==='story'){this.departing=this.t;return}
     if(!pauses[this.phase])return;
     this.last=performance.now();this.pauseIndex++;
     if(this.phase==='ring')this.phaseTo('live');
     else this.track();
   }
   get winding(){return this.phase==='wind'||this.phase==='exit'}
   get night(){return this.phase==='exit'||this.phase==='letter'}
   get progress(){return this.beats/(this.night?HomeScore.beats:10)}
   get hint(){return this.night?'转动手柄，走出教室':'转动五圈，上紧发条'}
   init(skipGate,letterOnly=false){
     this.close();this.active=true;this.time=0;this.beats=0;this.line=0;this.last=performance.now();
     this.art.focus=433;this.art.span=925;this.art.panSpeed=0;this.intro=true;
     overlay.hidden=false;screen.style.opacity=0;
     start.hidden=skipGate;date.hidden=!skipGate;date.style.opacity=1;
     dark.style.opacity=0;tree.hidden=true;card.hidden=true;
     this.phaseTo('ready');
     if(letterOnly){
       start.hidden=true;date.hidden=true;this.beats=HomeScore.beats;
       this.phaseTo('letter');
     }else if(skipGate)this.begin();
     this.frameID=requestAnimationFrame(this.loop);
   }
   begin(){
     start.hidden=true;date.hidden=false;writeDate(-1);
     this.rang=false;
     this.phaseTo('bell');this.last=performance.now();this.wake();this.prepare();
   }
   prepare(){
     const ctx=this.audio.ctx;if(!ctx||this.loading)return;
     this.loading=Promise.all([['live',window.classRecording],['ring',window.classLaugh]].map(async ([key,data])=>{
       try{this.buffers[key]=await decode(ctx,data)}
       catch{this.buffers[key]=data}
       if(this.phase===key)this.track();
     }));
   }
   silence(){
     if(this.source){this.source.onended=null;this.source.stop();this.source.disconnect();this.source=null}
     if(this.level){this.level.disconnect();this.level=null}
     if(this.element){this.element.pause();this.element=null}
     this.reference=null;
   }
   track(){
     this.silence();this.prepare();
     if(this.audio.muted||!this.active||this.waiting||document.hidden)return;
     const buffer=this.buffers[this.phase];if(!buffer)return;
     if(typeof buffer==='string'){
       const el=this.element=new Audio(buffer);el.currentTime=this.t;el.play().catch(()=>{});return;
     }
     const ctx=this.audio.ctx,src=ctx.createBufferSource();src.buffer=buffer;
     const now=ctx.currentTime,end=pauses[this.phase]?.[this.pauseIndex]??buffer.duration;
     const duration=Math.min(buffer.duration,end)-this.t;
     if(duration<=0)return;
     // Schedule the exact boundary on the audio clock as well. Even if the
     // main thread misses a frame, the reply cannot play before the click.
     const volume=ctx.createGain(),ramp=Math.min(.008,duration*.3);
     src.connect(volume);volume.connect(ctx.destination);
     volume.gain.setValueAtTime(0,now);
     volume.gain.linearRampToValueAtTime(1,now+ramp);
     volume.gain.setValueAtTime(1,now+duration-ramp);
     volume.gain.linearRampToValueAtTime(0,now+duration);
     this.reference=now-this.t;src.start(now,this.t,duration);this.source=src;this.level=volume;
   }
   soundChanged(){
     if(this.phase==='live'||this.phase==='ring')this.track();
     else if(!this.audio.muted)this.prepare();
   }
   close(){
     this.silence();cancelAnimationFrame(this.frameID);
     this.puzzle=null;
     if(this.active){Cleanup.close();window.ChordGame?.close()}
     this.active=false;this.phase='off';overlay.hidden=true;handle.disabled=false;
     delete game.dataset.room;delete game.dataset.cue;delete game.dataset.turns;delete game.dataset.next;
     $('paper').classList.remove('played');$('room-status').textContent='';
   }
   phaseTo(id){
     this.waiting=false;this.pauseIndex=0;
     this.phase=id;game.dataset.room=id;this.t=0;handle.disabled=!this.winding;
     if(id==='ring'||id==='live')this.track();
     if(this.winding){
       this.beats=0;this.lastTurn=0;game.dataset.turns=0;hint.textContent=this.hint;
       this.redraw(true);
     }
     if(id==='story')this.cue(0);
     else {delete game.dataset.cue;delete game.dataset.next}
     if(id==='puzzle'){
       this.stop();$('room-status').textContent='';
       const session=this.puzzle={};
       window.ChordGame.start({audio:this.audio,onDone:()=>{
         if(this.puzzle!==session||!this.active||this.phase!=='puzzle')return;
         this.puzzle=null;this.last=performance.now();
         this.phaseTo('wind');this.paint(-1);
       }});
     }
     if(id==='clean'){
       this.stop();
       Cleanup.start({audio:this.audio,onDone:()=>{
         if(!this.active)return;
         this.last=performance.now();this.phaseTo('exit');this.art.focus=1420;this.paint(-1);
       }});
     }
     if(id==='letter'){
       this.stop();dark.style.opacity=1;tree.hidden=true;this.type(0);
       card.hidden=false;card.scrollTop=0;
     }
   }
   cue(index){
     this.line=index;this.t=0;game.dataset.cue=index;
     this.departing=null;this.waiting=false;delete game.dataset.next;
     if(script[index][3]==='D')ClassAudio.chord(this.audio);
   }
   advance(beats,stamp,begin,coasting=false){
     if(!this.active||!this.winding)return 0;
     if(!coasting)this.lastTurn=this.t;
     const last=this.beats,end=this.night?HomeScore.beats:10;
     this.beats=last+beats>=end-.00001?end:last+beats;
     const delta=this.beats-last;
     game.dataset.turns=(this.beats/2).toFixed(3);
     if(this.night)this.audio.steadyAdvance(last,this.beats,HomeScore,stamp,begin);
     else hint.textContent='上紧发条　'+Math.floor(this.beats/2)+' / 5';
     if(this.beats===end){
       if(this.night)this.phaseTo('letter');
       else {this.stop();this.phaseTo('full')}
     }
     return delta;
   }
   frame(now){
     if(!this.active)return;
     this.frameID=requestAnimationFrame(this.loop);
     if(document.hidden||this.phase==='ready'||this.phase==='clean'||this.phase==='puzzle')return;
     const dt=Math.max(0,(now-this.last)/1000);
     // 16.67 ms at 60 Hz must pass the gate. Skip duplicate draws on
     // high-refresh monitors without dropping every other normal frame.
     if(dt<1/68)return;
     this.last=now;
     const boundary=pauses[this.phase]?.[this.pauseIndex];
     if(boundary!=null&&this.waiting){this.paint(dt);return}
     this.t+=dt;this.time+=Math.min(dt,.24);
     if(this.reference!=null&&this.audio.ctx.state==='running')this.t=this.audio.ctx.currentTime-this.reference;
     if(boundary!=null&&this.t>=boundary){
       this.t=boundary;this.silence();this.waiting=true;game.dataset.next='true';
       this.paint(dt);return;
     }
     const t=this.t;
     switch(this.phase){
       case 'bell':
         if(!this.rang&&t>=bellDelay){this.rang=true;ClassAudio.bell(this.audio)}
         writeDate(t-dateAt);
         if(t>=portraitAt&&this.loaded){this.phaseTo('portrait');screen.style.opacity=1}
         else return;
         break;
       case 'portrait':
         date.style.opacity=1-ease(t/.94);
         if(t>=4.09&&this.intro){this.audio.shutter();this.intro=false}
         if(t>5.03){date.hidden=true;this.phaseTo('walk')}
         break;
       case 'walk':if(t>6.64)this.phaseTo('story');break;
       case 'story':{
         const [duration,,,action]=script[this.line];
         if(action){
           if(t>=duration)this.cue(this.line+1);
         }else if(this.departing!==null){
           if(t-this.departing>=fade){
             if(this.line===script.length-1){this.phaseTo('puzzle');return}
             this.cue(this.line+1);
           }
         }else if(!this.waiting&&t>=.32){
           this.waiting=true;game.dataset.next='true';
         }
         break;
       }
       case 'full':if(t>=.64)this.phaseTo('count');break;
       case 'count':if(t>=2.1)this.phaseTo('ring');break;

       case 'live':
         if(t>=67){this.silence();this.phaseTo('clean');return}
         break;
       case 'exit':
         if(this.progress>=doorClosed&&this.progress<fadeAt)hint.textContent='再转半圈，听完尾声';
         if(this.progress>=fadeAt){
           hint.textContent='';
           // Finish the last few turns if the player lets go in the fade.
           // Do not add any motion while the player is still turning.
           if(t-this.lastTurn>.24)this.coast(Math.min(dt,.055),now);
           if(this.phase!=='exit')return;
         }
         break;
       case 'letter':this.type(t);return;
     }
     this.paint(dt);
   }
   paint(dt){
     const t=this.t,p=this.progress;
     const s={time:Math.max(0,this.time-portraitAt),says:[],speaking:-1,focus:1485,written:0,night:this.night,
       door:0,progress:p,phase:this.phase,age:t};
     if(this.phase==='portrait'){
       s.meet={walk:0,photo:t<4.1,count:t<1.05?'':t<4.05?String(3-Math.floor(t-1.05)):''};
       s.glow=t>=4.06?1-ease((t-4.06)/.39):0;
       date.style.opacity=Math.max(1-ease(t/.94),s.glow*.83);
       s.focus=453;
     }
     if(this.phase==='walk'){
       s.meet={walk:t};s.focus=lerp(443,1650,ease(t/5.25));
     }
     if(this.phase==='story'){
       const [duration,who,what,action]=script[this.line];
       const here=centre[this.line],from=centre[this.line-1]??1650;
       // Pan only when the reader turns the page. A held line stays framed.
       const distance=clamp(Math.abs(here-from)/725);
       s.focus=lerp(from,here,ease(t/(.16+.19*distance)));
       s.span=800+195*distance*ease(1-t/.57);
       if(what){
         s.speaking=t<duration&&this.departing===null?who:-1;
         s.bubble=ease(t/fade)*(this.departing===null?1:1-ease((t-this.departing)/fade));
         s.says=[[who,what]];
       }
       if(action==='D')s.chord=clamp(t/.44);
     }else if(!s.meet)s.written=1;
     if(this.phase==='count'){
       s.says=[[4,['三','二','一'][Math.min(2,Math.floor(t/.7))]]];s.focus=1820;
       s.bubble=ease((t%.7)/.08)*ease((.7-t%.7)/.11);
     }
     if(this.phase==='ring'){
       s.focus=lerp(1820,1490,ease((t-.25)/.68));
       s.span=lerp(800,1250,ease((t-.25)/.67));
       s.bubble=ease((t-1)/.12);
       if(t>1)s.says=[[4,'哈哈哈哈哈哈',-57],[3,'哎呀'],[2,'哈哈哈',-107],[0,'什么呀']];
     }
     if(this.phase==='live'){
       // Anticipate the next speaker, then widen to cover both sides of
       // the exchange with the woman at the door.
       s.focus=Ensemble.curve(t,[0,1490,.9,1615,2.2,1615,3.55,1485,9.6,1485,
         12,1225,18.6,1225,21.8,1485,26,1485,28.2,1632,31.4,1632,33.3,1435,
         35.6,1435,38.7,1690,45.75,1690,48.48,1350,51.7,1350,54.34,1680,
         57.34,1680,59.03,1196,60.36,1196,61.03,1380,62.72,1190,64.1,1190,66.25,1613]);
       s.span=Ensemble.curve(t,[0,1050,1,860,36.1,860,38.5,1040,44.6,1040,46.8,860,
         57,860,59.03,1240,60.73,1240,62.1,955,63.5,955,65.15,1090]);
       if(t<3.17)s.says=[[3,t<.88?'五':t<1.76?'六':t<2.37?'七':'走']];
       s.door=clamp((t-58.35)/.78);
       if(t>59.29&&(t<60.31||t===60.31&&this.waiting)){
         s.says=[[5,'收一下吧']];s.bubble=ease((t-59.29)/.14);
       }
       else if(t>=60.31&&(t<62.46||t===62.46&&this.waiting)){
         s.says=[[3,'好的好的好的']];s.bubble=ease((t-60.31)/.09);
       }
     }
     if(this.night){
       s.written=0;s.focus=lerp(1158,800,ease(p/.78));
       dark.style.opacity=ease((p-fadeAt)/(1-fadeAt));
     }
     const transcript=s.meet?.count||s.says.map(([i,m])=>cast[i]+'说“'+m+'”').join('　');
     if($('room-status').textContent!==transcript)$('room-status').textContent=transcript;
     this.art.render(s,dt);
   }
   type(seconds){
     const n=Math.floor(seconds*11.6);
     if(n===this.typed&&n!==0)return;
     this.typed=n;
     let remaining=n;
     for(const [el,words,rest] of text){
       rest.textContent=words.slice(Math.max(0,remaining)).join('');
       el.textContent=words.slice(0,Math.max(0,remaining)).join('');
       el.classList.toggle('typing',remaining>=0&&remaining<words.length);
       remaining-=words.length;
     }
     if(n>=characters){
       tree.hidden=false;cancelAnimationFrame(this.frameID);
     }
   }
 }
 window.Classroom=Classroom;
})();
