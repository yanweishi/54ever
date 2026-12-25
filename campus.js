// The music stops at the half-turn mark. The camera and caps have their own
// clock, so a photograph can catch any pose without moving the score.
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const game=$('game'),paper=$('paper'),handle=$('handle'),toss=$('toss'),
   camera=$('shutter'),finder=$('finder'),flash=$('flash'),guide=$('guide');
 const scoreButtons=[...$('scores').querySelectorAll('button')];
 const names=['三文鱼','三三得九','roc','alt'];
 const withinGroup=i=>Math.min(names.length-1,Math.max(0,i));
 const summerGuide='转动手柄，接着奏';
 class Campus{
   constructor(audio,wake,stop,reset){
     this.audio=audio;this.wake=wake;this.stop=stop;this.reset=reset;
     this.art=new Yearbook($('yearbook'));
     this.selected=0;this.active=false;this.stage='off';this.frame=0;
     this.owner=3;this.target=3;this.tilt=0;
     this.art.ready.then(()=>this.syncShutter());
     const c=toss.querySelector('canvas').getContext('2d');
     drawMortarboard(c,124,66,-.145,false,.34,2.1);
     camera.innerHTML=InstantPrint.cameraIcon;
     scoreButtons.forEach((btn,i)=>btn.onclick=()=>{
       if(!this.active||this.selected===i||this.summer||this.locked)return;
       this.selected=i;this.reset();this.wake();
     });
     camera.onpointerdown=e=>{if(e.button===0){e.preventDefault();this.snap()}};
     camera.onclick=e=>{if(!e.detail)this.snap()};
     toss.onclick=e=>{if(this.canRemove&&(!this.summer||!e.detail))this.remove()};
     toss.onpointerdown=e=>{
       const fromHead=this.summer&&this.canRemove;
       if((this.stage!=='holding'&&!fromHead)||this.drag||e.button!==0)return;
       e.preventDefault();toss.setPointerCapture(e.pointerId);
       if(this.summer)this.resetAim();
       this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,fromHead,bounds:toss.getBoundingClientRect()};
       toss.classList.add('held');
       if(fromHead)this.remove();
     };
     toss.onpointermove=e=>{
       if(this.drag?.id===e.pointerId)this.pull(e.clientY-this.drag.y,e.clientX-this.drag.x);
     };
     toss.onpointerup=e=>{
       if(this.drag?.id!==e.pointerId)return;
       this.pull(e.clientY-this.drag.y,e.clientX-this.drag.x);this.drop(true);
     };
     toss.onlostpointercapture=toss.onpointercancel=e=>{if(this.drag?.id===e.pointerId)this.drop(false)};
     const cancelPull=()=>{
       if(this.queued)this.resetAim();
       this.drop(false);
     };
     window.addEventListener('blur',cancelPull);
     window.addEventListener('resize',()=>{if(this.summer)cancelPull()});
     document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelPull()});
     toss.onblur=()=>{if(this.drag?.key)this.drop(false)};
     toss.onkeydown=e=>{
       if(this.summer&&this.stage==='holding'&&['ArrowLeft','ArrowRight'].includes(e.code)){
         e.preventDefault();e.stopPropagation();
         if(!this.drag||this.drag.key)this.aim(withinGroup(this.target+(e.code==='ArrowRight'?1:-1)));
         return;
       }
       if(this.stage!=='holding'||!['ArrowDown','Enter','Space'].includes(e.code))return;
       e.preventDefault();e.stopPropagation();
       if(e.repeat||this.drag)return;
       this.drag={key:e.code,t:performance.now(),bounds:toss.getBoundingClientRect()};toss.classList.add('held');
       const hold=now=>{
         if(!this.drag?.key)return;
         this.pull(Math.max(8,(now-this.drag.t)*.17));
         this.keyFrame=requestAnimationFrame(hold);
       };hold(performance.now());
     };
     toss.onkeyup=e=>{
       if(e.code===this.drag?.key){e.preventDefault();this.drop(true)}
     };
   }
   get score(){return this.selected?window.PoplarScore:null}
   get total(){return this.score?.beats||this.audio.lengthBeats}
   get start(){return this.summer?this.total/2:0}
   get end(){return this.summer?this.total:this.total/2}
   get locked(){return this.stage!=='music'}
   get canRemove(){return this.stage==='pause'||(this.summer&&['music','done'].includes(this.stage))}
   get canShoot(){
     return this.active&&this.beats>=this.total/2&&!this.shot&&!!this.art.bg;
   }
   syncShutter(){
     camera.hidden=camera.disabled=!this.canShoot;
   }
   enter(chapter){
     this.leave();
     this.active=true;this.summer=chapter==='summer';
     this.begin();
   }
   begin(reset=true){
     if(reset&&this.summer){this.owner=3;this.tilt=0}
     this.cancel();
     this.beats=this.start;this.pose={stage:'music'};
     this.phase('music',this.summer?summerGuide:'按住手柄，绕圈转动');
     this.draw(this.start);
   }
   resetAim(){
     this.power=0;this.target=this.owner;this.queued=false;
     delete game.dataset.target;
     for(const key of ['--pull','--side','--direction'])toss.style.removeProperty(key);
     toss.classList.remove('held');
   }
   releaseToss(){
     const id=this.drag?.id;this.drag=null;
     if(id!=null&&toss.hasPointerCapture(id))toss.releasePointerCapture(id);
     cancelAnimationFrame(this.keyFrame);toss.classList.remove('held');
   }
   cancel(){
     cancelAnimationFrame(this.frame);this.releaseToss();
     this.resetAim();this.shot=false;
     clearTimeout(this.flashTimer);InstantPrint.close();
     finder.classList.remove('shot');flash.classList.remove('exposing');
   }
   leave(){
     if(this.summer&&this.pose?.landed){
       this.owner=this.target;this.tilt=this.pose.landingTilt??this.landingTilt;
     }
     this.cancel();this.active=false;this.stage='off';
     this.syncShutter();
     handle.disabled=false;toss.hidden=true;paper.classList.remove('prompt');
     delete game.dataset.phase;delete game.dataset.progress;delete game.dataset.owner;
   }
   phase(stage,message){
     game.dataset.phase=this.stage=stage;
     this.syncShutter();
     this.hint=message;guide.textContent=message;
     paper.classList.toggle('prompt',this.locked);
     handle.disabled=this.locked;
     scoreButtons.forEach((button,i)=>{
       button.disabled=this.locked||this.summer;
       button.setAttribute('aria-pressed',String(i===this.selected));
     });
     const lifting=this.summer&&stage==='removing';
     toss.hidden=!this.canRemove&&stage!=='holding'&&!lifting;
     toss.classList.toggle('lower',stage==='holding'||lifting);
     toss.title=this.summer
       ?(this.canRemove?'点击摘下'+names[this.owner]+'的帽子，或直接斜拉抛帽':'斜拉选人，松手抛帽，轻点戴回')
       :this.canRemove?'点击摘帽':'向下拉，松手抛帽';
     toss.setAttribute('aria-label',toss.title);
     if(this.summer&&stage==='holding')toss.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowDown');
     else toss.removeAttribute('aria-keyshortcuts');
   }
   draw(beats){
     if(beats!=null)this.beats=beats;
     game.dataset.progress=(360*this.beats/this.total).toFixed(3);
     if(this.summer){
       game.dataset.owner=this.pose.landed?this.target:this.owner;
       this.art.draw(this.beats,{owner:this.owner,tilt:this.tilt,target:this.target,power:this.power,...this.pose},true);
     }else this.art.draw(this.beats,this.pose,false);
   }
   limit(){
     this.stop();
     this.beats=this.end;
     if(this.summer)this.phase('done','');
     else this.phase('pause','点一下学士帽');
   }
   animate(ms,update,done){
     cancelAnimationFrame(this.frame);
     let last=performance.now(),elapsed=0;
     const frame=now=>{
       if(!this.active||this.shot)return;
       // Returning from a backgrounded tab should resume the toss in view.
       elapsed=Math.min(ms,elapsed+Math.max(0,Math.min(60,now-last)));last=now;
       this.pose=update(elapsed);this.draw();
       if(elapsed<ms)this.frame=requestAnimationFrame(frame);
       else done();
     };frame(last);
   }
   remove(){
     this.stop();this.phase('removing','');
     if(this.summer){
       // A quick flick can finish before the hand reaches the hat. Queue
       // the throw until the wearer has lifted it and wound up.
       const ready=()=>this.queued?this.launch(this.power):this.hold();
       this.animate(540,t=>({stage:'removing',pick:smooth(t/195),fold:smooth((t-210)/330),dip:0,raise:0}),()=>{
         if(this.power>0)this.animate(155,t=>this.grip(this.power*smooth(t/155)),ready);
         else ready();
       });
       return;
     }
     this.animate(875,t=>({stage:'removing',pick:smooth(t/305),fold:smooth((t-335)/540),dip:0,raise:0}),()=>this.hold());
   }
   resumeSummer(){
     this.resetAim();
     this.pose={stage:'music'};
     if(this.beats>=this.end)this.phase('done','');
     else this.phase('music',summerGuide);
     this.draw();
   }
   replaceHat(){
     this.resetAim();
     this.phase('replacing','');
     this.animate(820,t=>({stage:'replacing',pick:1-smooth((t-520)/300),fold:1-smooth(t/520),dip:0,raise:0}),()=>this.resumeSummer());
   }
   hold(){
     if(!this.drag)this.resetAim();
     this.phase('holding',this.summer?'斜拉选人，松手抛帽':'下拉学士帽，松手抛起');
     if(this.drag&&this.power>0)this.aim(this.target,this.degrees);
     this.pose=this.grip(this.power);this.draw();
   }
   grip(dip){return {stage:'holding',pick:1,fold:1,dip,raise:0}}
   aim(target,degrees){
     this.target=target;this.degrees=degrees;
     game.dataset.target=target;
     const dir=Math.sign(target-this.owner);
     toss.style.setProperty('--direction',(dir*48-22)+'deg');
     const label=(dir<0?'↖ ':dir>0?'↗ ':'↑ ')+names[target]+(degrees==null?'':' · '+Math.round(degrees*10)/10+'°');
     if(label!==this.hint)guide.textContent=this.hint=label;
   }
   pull(dist,dx){
     const limit=Math.min(155,Math.max(57,paper.clientHeight*.43),this.summer?paper.clientWidth*.33:Infinity);
     this.power=clamp(dist/limit);
     toss.style.setProperty('--pull',this.power*limit+'px');
     if(this.summer){
       if(dx!=null){
         // The pull is opposite the flight. Measure the pointer before
         // clamping the drawn icon, so a narrow screen keeps all 4 choices.
         const angle=dist>3?Math.atan2(Math.abs(dx),dist)*180/Math.PI+1e-7:0;
         const steps=angle<5?0:angle<10?1:angle<20?2:3;
         if(this.power>0||game.dataset.target!=null)this.aim(withinGroup(this.owner-Math.sign(dx)*steps),angle);
       }else{
         this.aim(this.target);
         dx=(this.owner-this.target)*.13*this.power*limit;
       }
       const box=this.drag.bounds;
       const offset=Math.min(innerWidth-box.right-6,Math.max(6-box.left,dx));
       toss.style.setProperty('--side',offset+'px');
       if(this.stage==='removing')return;
     }
     this.pose=this.grip(this.power);this.draw();
   }
   drop(ok){
     if(!this.drag)return;
     const {fromHead}=this.drag;
     this.releaseToss();
     const fire=ok&&this.power>.035;
     if(this.stage==='removing'){
       if(fire){this.queued=true;toss.classList.add('held')}
       else this.resetAim();
       return;
     }
     if(fire)this.launch(this.power);
     else if(this.summer&&ok&&!fromHead)this.replaceHat();
     else if(this.power>0){
       const dip=this.power;
       this.phase('releasing','');
       this.animate(180,t=>({stage:'releasing',pick:1,fold:1,dip:dip*(1-smooth(t/180)),raise:0}),()=>this.hold());
     }else this.hold();
   }
   launch(power){
     this.queued=false;delete game.dataset.target;
     this.phase('flight','点左侧相机，拍下这一刻');
     if(this.summer){
       const path=this.art.relay(this.beats,this.owner,this.target,power,this.tilt);
       this.landingTilt=path.tilt;
       this.animate(path.duration,path.sample,()=>{
         this.owner=this.target;this.tilt=path.tilt;
         this.resumeSummer();
       });
       return;
     }
     const height=84+power*191,duration=2*Math.sqrt(2*height/780);
     this.animate(210+duration*1000+420,ms=>{
       const t=(ms-210)/1000;
       const pose={stage:'flight',pick:1,fold:1,dip:power*(1-smooth(ms/210)),
         raise:smooth(ms/210)*(1-smooth((t-duration)/.42))};
       if(t>=0&&t<=duration)pose.fly={height,duration,elapsed:t};
       return pose;
     },()=>this.hold());
   }
   snap(){
     if(!this.canShoot)return;
     const frame=this.art.expose(),stage=this.stage;
     const acceptCatch=()=>{
       if(this.summer&&stage==='flight'){
         this.owner=this.target;this.tilt=this.pose.landingTilt??this.landingTilt;
       }
     };
     if(this.pose.landed)acceptCatch();
     this.queued=false;delete game.dataset.target;
     this.shot=true;cancelAnimationFrame(this.frame);this.releaseToss();
     this.stop();this.wake();this.audio.shutter();
     this.phase('photo','');
     finder.classList.add('shot');flash.classList.add('exposing');
     this.flashTimer=setTimeout(()=>{
       InstantPrint.show(frame,{
         onRetake:()=>{
           this.cancel();
           if(this.summer&&['done','music'].includes(stage))this.resumeSummer();
           else if(stage==='pause'){
             this.phase('pause','点一下学士帽');this.draw();
           }else this.hold();
         },
         onNext:()=>{if(this.summer){acceptCatch();this.cancel();this.resumeSummer()}else location.hash='summer'}
       });
       flash.classList.remove('exposing');finder.classList.remove('shot');
     },476);
   }
 }
 window.Campus=Campus;
})();
