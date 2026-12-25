// +54ever · graduation and summer. Atlas coordinates describe the bare head,
// the shoulder, elbow and palm. The hood, hand and cap have separate pivots.
(() => {
 'use strict';
 const {piece,hinge}=PaperJoints;
 const pi=Math.PI, tau=pi*2, cos=Math.cos,sin=Math.sin;
 const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t));
 // Same bare-head-to-sole scale for both outfits, excluding caps and raised hands.
 const heightCm=[175,160,185,163]; // 三文鱼、三三得九、roc、alt（与阳）
 const unitsPerCm=3.04;
 const gowns=[
  {x:316,axis:345,crown:82,sole:930,hip:685,shoulder:[265,296],elbow:[186,205],hand:[115,98],
   feet:'M250 698H442L461 931H235Z',
   body:'M259 49H460L529 610L467 742H195L235 429L247 373Q230 298 265 226Z',
   arm:'M53 25H200L267 229Q302 334 248 381L88 291Z'},
  {x:511,axis:816,crown:83,sole:930,hip:679,shoulder:[733,298],elbow:[646,203],hand:[549,83],
   feet:'M708 696H904L923 931H702Z',
   body:'M698 31H924L1000 621L944 743H661L705 413L716 378Q701 298 739 236L714 217Z',
   arm:'M483 11H616L693 180L737 239Q779 329 714 384L552 300Z'},
  {x:708,axis:1309,crown:22,sole:931,hip:695,shoulder:[1215,266],elbow:[1123,172],hand:[1046,62],
   feet:'M1217 710H1405L1432 931H1197Z',
   body:'M1189 0H1419L1510 535L1458 755H1162L1205 365Q1178 267 1204 197L1177 135Z',
   arm:'M985 0H1128L1206 198Q1242 280 1200 368L1017 257Z'}
 ];
 const summer=[
  {x:210,axis:285,crown:72,sole:873,hip:471,shoulder:[232,259],elbow:[177,177],hand:[111,80],
   feet:'M220 475H365L396 876H198Z',
   body:'M205 49H405L417 557L344 571L348 500L202 496L197 380L217 321Q216 264 244 225L260 222L250 206L206 172Z',
   arm:'M65 8H144L248 233Q252 293 213 321L58 162Z'},
  {x:406,axis:708,crown:79,sole:872,hip:679,shoulder:[643,270],elbow:[598,182],hand:[545,85],
   feet:'M625 692H786L784 875H634Z',
   body:'M620 49H792L841 557L830 731H579L602 432L647 308Q632 277 655 227L627 174Z',
   arm:'M487 24H573L590 119L614 160L642 216L661 244Q675 287 645 312L569 278Z'},
  {x:603,axis:895,crown:31,sole:1234,hip:628,shoulder:[791,331],elbow:[715,213],hand:[652,91],radius:42,
   feet:'M765 602H990L984 758 1020 781 1028 1244H763Z',
   body:'M734 4H1079V789L982 762L989 664L739 660L751 490L791 395Q774 319 807 280L853 265L834 228L738 170Z',
   arm:'M558 6H710L803 263Q834 309 794 413L640 217Z'},
  // Register alt's own hair, glasses and chin on the lavender hood.
  {...gowns[1],x:811,body:'M703 201L787 230L801 216L819 222L840 216L863 247L938 246L1000 621L944 743H661L705 413L716 378Q701 298 739 236Z'}
 ];
 function rig(img,f,index,formal){
   const [ex,ey]=f.elbow,[sx,sy]=f.shoulder,[px,py]=f.hand;
   const ax=Math.atan2(ey-sy,ex-sx),bx=Math.atan2(py-ey,px-ex);
   const radius=f.radius||(formal?53:22);
   function section(angle){
     return piece(img,f.arm,c=>{
       c.save();c.translate(ex,ey);c.rotate(angle);
       c.beginPath();c.arc(0,0,radius,pi/2,pi*1.5);
       c.lineTo(600,-600);c.lineTo(600,600);c.closePath();c.restore();c.clip();
     });
   }
   const h=heightCm[index]*unitsPerCm;
   return {...f,h,index,formal,ax,bx,L:Math.hypot(ex-sx,ey-sy),R:Math.hypot(px-ex,py-ey),
     body:piece(img,f.body),feet:piece(img,f.feet),arm:piece(img,f.arm),
     upper:section(ax+pi),fore:section(ax),scale:h/(f.sole-f.crown)};
 }
 // Mortarboard and silk tassel. The cord pivots freely even as the board spins.
 function capTile(){
   const a=document.createElement('canvas');a.width=528;a.height=244;
   const c=a.getContext('2d');c.scale(4,4);c.translate(66,27);c.lineJoin='round';
   let seed=193;
   const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   function shade(path,tone){
     let p=new Path2D(path);c.fillStyle=tone;c.fill(p);c.save();c.clip(p);
     for(let i=0;i<3300;i++){
       const x=126*rnd()-63,y=56*rnd()-24;
       c.strokeStyle=['#fff5d339','#351b3c5c','#bb89663d','#45507880'][i%4];
       c.lineWidth=.17+rnd()*.3;c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*7,y-rnd()*7);c.stroke();
     }
     c.restore();c.strokeStyle='#201e2a';c.lineWidth=1;c.stroke(p);
   }
   shade('M-31 -1L-29 29Q-2 20 29 29L32 -3Z','#242331');
   shade('M-55 1L-1 -17L55 1L55 4L1 22L-55 4Z','#171624');
   shade('M-56 1L-1 -20L56 0L1 19Z','#383647');
   c.strokeStyle='#b59f9380';c.lineWidth=.7;c.stroke(new Path2D('M-55 1L0 19L53 1M-27 27Q-4 20 25 26'));
   return a;
 }
 const board=capTile();
 function cap(c,x,y,angle,red,swing,scale=1){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
   c.drawImage(board,-66,-27,132,61);c.lineCap='round';
   const color=red?'#db302e':'#8f60d6';
   c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(16,-2,43,6);
   c.strokeStyle='#16152b';c.lineWidth=2.5;c.stroke();c.strokeStyle=color;c.lineWidth=1.4;c.stroke();
   c.beginPath();c.arc(0,-1,2.1,0,tau);c.fillStyle='#b89d60';c.fill();
   c.translate(43,6);c.rotate(swing-angle);
   c.strokeStyle='#382846';c.lineWidth=1.8;c.stroke(new Path2D('M0 0Q1 8 0 18'));
   c.beginPath();c.arc(0,17,3,0,tau);c.fillStyle='#e1b769';c.fill();c.stroke();
   c.fillStyle=color;c.lineWidth=1.1;
   let fringe=new Path2D('M-2 19L-5 45Q0 48 5 45L2 19Z');c.fill(fringe);c.stroke(fringe);
   c.strokeStyle=red?'#ff9780':'#d4baff';c.lineWidth=1.1;
   c.stroke(new Path2D('M-1 20L-3 44M.2 21L1 45M2 25L4 43'));
   c.restore();
 }
 window.drawMortarboard=cap;
 function arm(c,f,a,b,front){
   const [sx,sy]=f.shoulder,[ex,ey]=f.elbow;
   c.save();hinge(c,sx,sy,a-f.ax);
   if(!front)f.upper(c);
   else{hinge(c,ex,ey,b-f.bx-a+f.ax);f.fore(c)}
   c.restore();
 }
 // Rotate the shoulder and elbow independently, matching the hand to the
 // edge of the cap at the temple, then bring both down together.
 function pose(f,beat,state){
   const j=f.index;
   const wave=sin(pi*beat+[0,-.18,.14,-.23][j]*(1-cos(pi*beat)));
   const armIndex=j===3?1:j;
   const rest=f.formal?.36:.075;
   // Give the two shorter graduates room to wave beside a taller friend.
   const close=!f.formal&&j===1;
   const offset=rest+(j===3 ? .073 : close ? .042 : 0)+(j===3 ? .16 : f.formal||close ? .21 : .27)*wave;
   const normal={a:f.ax+offset,b:f.bx+offset,lean:.044*wave,take:0,fold:0,raise:0,dip:0};
   if(!f.formal||!state.pick)return normal;
   const {pick,fold,dip,raise}=state;
   const [sx,sy]=f.shoulder,dx=f.axis-121-sx,dy=f.crown-7-sy;
   const distance=Math.min(f.L+f.R-.01,Math.hypot(dx,dy));
   const alpha=Math.atan2(dy,dx)-Math.acos((distance*distance+f.L*f.L-f.R*f.R)/(2*distance*f.L));
   const beta=Math.atan2(dy-f.L*sin(alpha),dx-f.L*cos(alpha));
   const a=mix(mix(mix(normal.a,alpha,pick),-3.91-.34*dip,fold),-2.14+.08*armIndex,raise);
   const b=mix(mix(mix(normal.b,beta,pick),-.22+.77*dip,fold),-1.33+.10*armIndex,raise);
   return {a,b,lean:normal.lean*(1-pick),take:pick,fold,raise,dip};
 }
 function shadow(c){
   for(const [r,opacity] of [[70,.10],[50,.12],[31,.10]]){
     c.fillStyle='rgba(62,42,56,'+opacity+')';c.beginPath();c.ellipse(-1,1,r,5+r*.035,-.013,0,tau);c.fill();
   }
 }
 // Fourth chapter. One shared cap, independent of who is wearing a gown.
 // Coordinates below are in the square 1000-unit viewfinder. Recording both
 // the launch and catch in this space lets us hit people of different heights.
 const floorY=933, gravity=1260, liftMs=290, settleMs=370;
 const empty={stage:'music'};
 function relayPose(f,beat,state){
   const base=pose(f,beat,empty),id=f.index;
   const p={...base,squash:0};
   if(id===state.owner&&state.pick){
     const take=state.pick,fold=state.fold,dip=state.dip,raise=state.raise;
     const side=Math.sign(state.target-state.owner);
     // Inverse kinematics at the left rim, allowing for its current slant.
     const [sx,sy]=f.shoulder,dx=f.axis-sx-46/f.scale;
     const dy=f.crown-sy+(14-46*state.tilt)/f.scale;
     const d=Math.min(f.L+f.R-.01,Math.hypot(dx,dy));
     const a=Math.atan2(dy,dx)-Math.acos(clamp((d*d+f.L*f.L-f.R*f.R)/(2*d*f.L)));
     const b=Math.atan2(dy-f.L*sin(a),dx-f.L*cos(a));
     const restA=mix(a,-4.04-.31*dip,fold),restB=mix(b,-.22+.65*dip,fold);
     p.a=mix(base.a,mix(restA,-2.13+side*.16,raise),take);
     p.b=mix(base.b,mix(restB,-1.35+side*.13,raise),take);
     p.lean=mix(base.lean,.04*side*raise-.023*dip,take);
     p.take=take;p.squash=.036*dip;
   }
   if(id===state.target&&state.nod){
     p.squash+=.012*state.nod;
     p.a-=.066*state.nod;p.b-=.095*state.nod;
   }
   if(id===state.owner&&state.follow){
     p.a+=state.follow*.085;p.b+=state.follow*.12;
   }
   return p;
 }
 function toWorld(f,p,x,y){
   const dx=(x-f.axis)*f.scale,dy=(y-f.hip)*f.scale;
   return {x:f.x+dx*cos(p.lean)-dy*sin(p.lean),
           y:floorY+(dy*cos(p.lean)+dx*sin(p.lean)+(f.hip-f.sole)*f.scale)*(1-p.squash)};
 }
 function onCrown(f,p,tilt,beat){
   const q=toWorld(f,p,f.axis,f.crown);
   return {...q,angle:p.lean+tilt,swing:.10*sin(pi*beat)*(1-p.take)};
 }
 function inHand(f,p,state,beat){
   const head=onCrown(f,p,state.tilt,beat),fold=state.fold||0;
   if(!fold)return head;
   const [sx,sy]=f.shoulder;
   const palm=toWorld(f,p,sx+cos(p.a)*f.L+cos(p.b)*f.R,sy+sin(p.a)*f.L+sin(p.b)*f.R);
   const grip=smooth(fold*6);
   const angle=mix(head.angle,-.17-.085*state.raise+.135*state.dip,smooth(fold));
   return {x:mix(head.x,palm.x+46-8*state.raise,grip),
           y:mix(head.y,palm.y-14+46*angle-5*state.raise,grip),
           angle,swing:head.swing+.16*sin(pi*fold)};
 }
 function parcel(group,beat,owner,target,power,tilt){
   const from=group[owner],to=group[target],release={owner,target,power,tilt,pick:1,fold:1,dip:0,raise:1};
   const start=inHand(from,relayPose(from,beat,release),release,beat);
   const end=onCrown(to,relayPose(to,beat,empty),0,beat);
   // Solve each leg of the arc against the same acceleration. Even a light
   // diagonal throw needs to clear the hair and hands of the friends between.
   const apex=mix(231,78,Math.pow(clamp(power),.82));
   const up=Math.sqrt(2*(start.y-apex)/gravity),down=Math.sqrt(2*(end.y-apex)/gravity);
   const total=up+down,vx=(end.x-start.x)/total;
   const position=t=>({x:start.x+vx*t,y:apex+gravity*(t-up)**2/2});
   return {position,up,total,start,end,vx};
 }
 function trajectory(group,beat,owner,target,power,tilt){
   const {position,up,total,start,end,vx}=parcel(group,beat,owner,target,power,tilt);
   const sign=target<owner?-1:1,hit=liftMs+total*1000;
   const landingTilt=(Math.random()<.5?-1:1)*(.037+.084*Math.random());
   const duration=hit+settleMs;
   const sample=ms=>{
     const t=(ms-liftMs)/1000;
     const state={stage:'flight',owner,target,power,tilt,landingTilt,landed:ms>=hit,pick:1,fold:1,dip:0,raise:1};
     if(t<0){
       const u=clamp(ms/liftMs);
       state.dip=power*(1-smooth(u));state.raise=u*u*(2-u);
       // Match the speed and direction of the free cap at the instant the
       // wrist lets go. Keep the rim in the palm for the rest of the lift.
       if(t>-.054){
         const hand=inHand(group[owner],relayPose(group[owner],beat,state),state,beat);
         const w=smooth(1+t/.054);
         state.free={...hand,x:mix(hand.x,start.x+t*vx,w),y:mix(hand.y,start.y-t*gravity*up,w)};
       }
     }else if(!state.landed){
       const u=t/total;
       state.pick=1-smooth((t-.14)/.55);
       state.follow=sin(pi*clamp(t/.47));
       const spin=u+.095*sin(pi*u);
       state.free={...position(t),angle:mix(start.angle,end.angle+landingTilt,smooth(u))+sign*tau*spin,
          swing:mix(-.4*vx/400,.10*sin(pi*beat),smooth(u))+sign*.81*sin(tau*u)};
     }else{
       const s=clamp((ms-hit)/settleMs);
       state.pick=0; state.nod=sin(pi*Math.sqrt(s))*(1-s);
       state.bounce=4.6*Math.max(0,sin(pi*clamp(s*2.4)))**.8;
       state.roll=sign*.065*sin(3*pi*s)*(1-s)**2;
       state.fringe=-sign*.4*sin(3*pi*s)*(1-s);
     }
     return state;
   };
   return {tilt:landingTilt,duration,sample,hit};
 }
 function aiming(state){
   return (state.stage==='holding'||state.stage==='removing')&&state.power>.035;
 }
 function flightGuide(c,group,beats,state){
   const {position,total,end}=parcel(group,beats,state.owner,state.target,state.power,state.tilt);
   c.save();c.lineCap='round';
   c.shadowColor='#512e23b0';c.shadowBlur=4;c.shadowOffsetY=1.3;
   c.strokeStyle='#fff9e8e6';c.fillStyle='#fff9e8';c.lineWidth=3.4;
   // Small dots stop short of the heads. A short double pencil mark indicates
   // the chosen wearer, even if a portrait screen is too small to read names.
   const n=31+5*Math.abs(state.owner-state.target);
   for(let i=1;i<n;i++){
     const p=position(i*total/n);
     if(p.y>end.y-42&&i>n*.5)continue;
     c.beginPath();c.arc(p.x,p.y,2.45,0,tau);c.fill();
   }
   c.translate(end.x,end.y-25);
   c.stroke(new Path2D('M-12 -11Q-4 -5 0 0L12 -12M-8 -21L0 -14L8 -22'));
   c.restore();
 }
 function relayGroup(c,group,beat,state,guide){
   const {owner=3,target=owner,tilt=0}=state;
   state={...state,owner,target,tilt};
   let hat=state.free;
   for(const f of group){
     const p=relayPose(f,beat,state),[sx,sy]=f.shoulder;
     c.save();c.translate(f.x,floorY);
     shadow(c);
     c.scale(f.scale,f.scale*(1-p.squash));c.translate(-f.axis,-f.sole);
     f.feet(c);hinge(c,f.axis,f.hip,p.lean);
     if(!p.take){
       c.save();hinge(c,sx,sy,p.a-f.ax);f.arm(c);c.restore();f.body(c);
     }else{
       arm(c,f,p.a,p.b,false);f.body(c);arm(c,f,p.a,p.b,true);
     }
     c.restore();
     if(!hat&&f.index===(state.landed?target:owner)){
       if(state.landed){
         hat=onCrown(f,p,state.landingTilt,beat);
         hat.angle+=state.roll;hat.y-=state.bounce;hat.swing+=state.fringe;
       }else hat=inHand(f,p,state,beat);
     }
   }
   if(guide&&aiming(state))flightGuide(c,group,beat,state);
   cap(c,hat.x,hat.y,hat.angle,false,hat.swing,1.18);
 }
 function render(c,f,beats,state,hats){
   const p=pose(f,beats,state),[sx,sy]=f.shoulder;
   const ground=933,z=f.scale,idx=f.index;
   const dip=f.formal?p.dip:0;
   c.save();c.translate(f.x,ground);
   shadow(c);
   c.scale(z,z*(1-.038*dip));c.translate(-f.axis,-f.sole);f.feet(c);
   hinge(c,f.axis,f.hip,p.lean);
   const moving=f.formal&&p.take>0;
   // The sleeves follow through the release and come back to the catch.
   // Keep the ballistic path tied to the release position, not this recoil.
   const flight=state.fly,u=flight?clamp(flight.elapsed/flight.duration):0;
   const follow=sin(pi*u)*(.075+.085*cos(2*pi*u+idx*.48));
   if(!moving){
     c.save();hinge(c,sx,sy,p.a-f.ax);f.arm(c);c.restore();
   }else arm(c,f,p.a+follow,p.b-follow*.7,false);
   f.body(c);
   if(moving)arm(c,f,p.a+follow,p.b-follow*.7,true);
   if(f.formal){
     const hx=sx+cos(p.a)*f.L+cos(p.b)*f.R,hy=sy+sin(p.a)*f.L+sin(p.b)*f.R;
     const grip=smooth(p.fold*3.7);
     const x=mix(f.axis,hx+91,grip),y=mix(f.crown-2,hy-39,grip);
     const angle=mix(0,-.18+.18*p.dip,grip);
     if(flight){
       const rise=4*u*(1-u),vx=[-55,5,54,-28][idx],spin=[-1,1,-1,1][idx];
       const xx=f.x+(x-f.axis)*z+vx*rise;
       const yy=ground+(y-f.sole)*z-flight.height*rise*[.96,1,.89,1][idx];
       hats.push(()=>cap(c,xx,yy,angle+spin*tau*u,idx===2,spin*.77*sin(tau*u),1.18));
     }else{
       cap(c,x,y,angle,idx===2,.1*sin(pi*beats)*(1-p.take)+.18*sin(p.fold*pi),1.18/z);
     }
   }
   c.restore();
 }
 // Use the original sloping campus stone and its lettering as one sprite.
 // A single scale factor keeps its 800 by 262 silhouette in both chapters
 // and in the portrait. The camera crops the plaza, never the inscription.
 function courtyard(bg,stone){
   const tile=document.createElement('canvas');tile.width=tile.height=1254;
   const c=tile.getContext('2d');c.scale(1.254,1.254);c.drawImage(bg,-34,-29,1034,1034);
   c.translate(-130,-202);c.scale(.89,.89);
   const profile=new Path2D('M502 673 Q463 594 455 556 C439 482 511 450 580 436 Q724 395 889 439 Q1054 482 1210 560 Q1266 583 1245 674 Q901 690 502 673Z');
   c.fillStyle='#37262f5e';c.shadowColor='#251b26bb';c.shadowBlur=17;c.shadowOffsetY=10;c.fill(profile);
   c.clip(profile);c.drawImage(stone,0,0);return tile;
 }
 class Yearbook {
   constructor(surface){
     this.surface=surface;
     this.ready=Promise.all(['art-campus.webp','art-gowns.webp','art-summer.webp','art-stone.webp','art-relay.png'].map(src=>{
       const img=new Image();img.src=src;return img.decode().then(()=>img);
     })).then(([bg,robes,light,stone,pair])=>{
       this.bg=courtyard(bg,stone);
       const alt=rig(robes,summer[3],3,true);
       const head=piece(light,'M1451 35H1688L1680 254L1590 251L1580 228L1564 234L1546 227L1536 246L1497 236L1461 183Z');
       const gown=alt.body;
       alt.body=c=>{gown(c);c.save();c.translate(-747,-9);head(c);c.restore()};
       this.light=summer.map((p,i)=>i===3?alt:rig(i===2?pair:light,p,i,false));
       this.formal=gowns.map((p,i)=>rig(robes,p,i,true));
       this.draw();
     });
   }
   relay(beats,owner,target,power,tilt){
     return trajectory(this.light,beats,owner,target,power,tilt);
   }
   draw(beats=this.beats||0,state=this.state||{stage:'music'},summer=this.summer||false,guide=true){
     this.beats=beats;this.state=state;this.summer=summer;
     if(!this.bg)return;
     const s=this.surface,c=s.getContext('2d');
     c.setTransform(s.width/1000,0,0,s.height/1000,0,0);
     c.drawImage(this.bg,0,0,1000,1000);
     const hats=[];
     if(summer)return relayGroup(c,this.light,beats,state,guide);
     const group=this.formal;
     for(const f of group)render(c,f,beats,state,hats);
     hats.forEach(draw=>draw());
   }
   expose(){
     const card=document.createElement('canvas');card.width=920;card.height=1240;
     const c=card.getContext('2d');
     // Preserve all four raised hands at native aspect. Complete the
     // bottom of the vertical frame with empty paving from the background.
     if(this.summer){
       c.save();c.translate(-9,948);c.scale(1,-1);
       c.drawImage(this.bg,0,-948,948,948);c.restore();
       const hideGuide=aiming(this.state);
       if(hideGuide)this.draw(this.beats,this.state,true,false);
       c.drawImage(this.surface,-9,0,948,948);
       if(hideGuide)this.draw();
     }else{
       c.scale(1.24,1.24);c.translate(-126,0);c.drawImage(this.surface,0,0,1000,1000);
     }
     return card;
   }
 }
 window.Yearbook=Yearbook;
})();
