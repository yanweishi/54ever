// People crossing the concourse. Positions are in the same 920-unit tall
// stage as the three friends, on an independent canvas behind them.
(() => {
  'use strict';
  const {piece}=window.PaperJoints;
  const pi=Math.PI;
  const random=(a,b)=>a+(b-a)*Math.random();
  const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const slope=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
  // Profile cutouts. The complete leading leg provides both articulated
  // legs. The second is darker and half a walking cycle out of phase.
  const models=[
    {top:90,hip:[205,419],knee:[260,563],ankle:[308,696],sole:49,foot:.33,r:34,
     coat:'M71 55H354V436L287 433L279 443Q203 443 125 437H71Z',
     leg:'M170 438H257L305 530L359 665L407 685V769H275L203 517Z'},
    {top:34,hip:[609,422],knee:[663,565],ankle:[710,695],sole:51,foot:.28,r:35,
     coat:'M479 15H738V432Q683 455 549 445L479 435Z',
     leg:'M572 445H670L735 598L813 687V772H677L604 505Z'},
    {top:106,hip:[993,429],knee:[1046,566],ankle:[1090,680],sole:64,foot:.24,r:33,
     coat:'M857 81H1133V444L1052 451Q993 459 922 449L857 418Z',
     leg:'M956 449H1047L1103 536L1196 690V766H1063L993 526Z'},
    {top:45,hip:[1410,421],knee:[1465,564],ankle:[1511,694],sole:51,foot:.31,r:39,
     coat:'M1228 17H1551V430L1508 438Q1414 449 1318 442L1228 409Z',
     leg:'M1368 441H1479L1548 605L1620 677V769H1479L1405 523Z'},
    {top:52,hip:[1811,421],knee:[1869,565],ankle:[1918,695],sole:49,foot:.32,r:36,
     coat:'M1697 23H1974V431L1903 442Q1805 448 1697 438Z',
     leg:'M1773 440H1878L1951 613L2018 676V770H1889L1811 518Z'}
  ];

  // Round overlapping ends avoid gaps at bent knees and ankles.
  function joint(c,pivot,angle,r){
    c.save();c.translate(...pivot);c.rotate(angle);
    c.beginPath();c.arc(0,0,r,pi/2,pi*1.5);
    c.lineTo(0,-500);c.lineTo(550,-500);c.lineTo(550,500);c.lineTo(0,500);
    c.closePath();c.restore();c.clip();
  }
  function rig(img,f){
    const a=slope(f.hip,f.knee),b=slope(f.knee,f.ankle);
    // Bake the cool station light into the small sprite tiles once.
    const light='rgba(159,164,196,.18)';
    const legs=tone=>({
      thigh:piece(img,f.leg,c=>joint(c,f.knee,-pi/2-a,f.r),tone),
      shin:piece(img,f.leg,c=>{
        joint(c,f.knee,pi/2-b,f.r);
        joint(c,f.ankle,-pi/2-b,16);
      },tone),
      shoe:piece(img,f.leg,c=>joint(c,[f.ankle[0]+3,f.ankle[1]+8],pi/2-b,30),tone)
    });
    return {...f,a,b,upper:dist(f.hip,f.knee),lower:dist(f.knee,f.ankle),
      torso:piece(img,f.coat,null,light),near:legs(light),far:legs('rgba(52,50,83,.26)')};
  }
  function bone(c,draw,origin,x,y,turn){
    c.save();c.translate(x,y);c.rotate(turn);c.translate(-origin[0],-origin[1]);
    draw(c);c.restore();
  }
  function leg(c,f,parts,stride,phase,hipY){
    // During contact the ground moves past the hip at walking speed.
    // During recovery the foot swings ahead, rolling from toe to heel.
    const u=Math.max(0,phase*2-1);
    const roll=.44*smooth((phase-.44)/.15)*(1-smooth((phase-.6)/.22))
      -.14*(1-smooth(phase/.075)+smooth((phase-.83)/.14));
    const pivot=roll>=0?62:-20;
    const dx=stride*(.25-phase+smooth(u))+f.sole*Math.sin(roll)+pivot*(1-Math.cos(roll));
    const y=-f.sole*Math.cos(roll)-pivot*Math.sin(roll)-24*Math.sin(pi*u);
    const dy=y-hipY;
    const length=Math.min(f.upper+f.lower-.01,Math.hypot(dx,dy));
    const angle=Math.atan2(dx,dy);
    // Solve the two rigid segments for that ankle position. The knee
    // always bends forward even when a passenger is mirrored.
    const bend=(a,b)=>Math.acos(Math.min(1,(length*length+a*a-b*b)/(2*length*a)));
    const thigh=angle+bend(f.upper,f.lower);
    const shin=angle-bend(f.lower,f.upper);
    bone(c,parts.shoe,f.ankle,dx,y,f.foot+roll);
    bone(c,parts.shin,f.knee,Math.sin(thigh)*f.upper,hipY+Math.cos(thigh)*f.upper,f.b-shin);
    bone(c,parts.thigh,f.hip,0,hipY,f.a-thigh);
  }
  function draw(c,p){
    const {model:f,stride,phase}=p;
    const length=f.upper+f.lower-1.5;
    const dip=length-Math.sqrt(length*length-(stride*.22)**2);
    const hipY=-f.sole-length+dip*(.5+.5*Math.cos(phase*4*pi));
    c.save();c.translate(p.x,p.ground);c.scale(p.scale*p.dir,p.scale);
    c.fillStyle='#4f405739';
    c.beginPath();c.ellipse(0,0,132,10,0,0,2*pi);c.fill();
    c.fillStyle='#4e4b56';
    c.beginPath();c.ellipse(0,hipY+9,43,38,0,0,2*pi);c.fill();
    leg(c,f,f.far,stride,(phase+.5)%1,hipY);
    leg(c,f,f.near,stride,phase,hipY);
    bone(c,f.torso,f.hip,0,hipY,.014*Math.sin(2*pi*phase)-.015);
    c.restore();
  }

  class Commuters {
    constructor(canvas,motion){
      this.canvas=canvas;this.motion=motion;
      this.ctx=canvas.getContext('2d');
      this.active=false;this.raf=0;this.people=[];
      this.update=()=>this.sync();
      document.addEventListener('visibilitychange',this.update);
      motion.addEventListener('change',this.update);
      const img=new Image();img.src='art-walkers.webp';
      this.ready=img.decode().then(()=>{
        this.models=models.map(f=>rig(img,f));
        this.sync();
      });
      this.frame=now=>{
        if(now+.75>=this.nextFrame){
          this.advance(Math.min(.10,(now-this.last)/1000));
          this.last=now;
          this.nextFrame=Math.max(now+1,this.nextFrame+1000/60);
          this.paint();
        }
        this.raf=requestAnimationFrame(this.frame);
      };
    }
    setActive(active){
      this.active=active;this.sync();
    }
    resize(w,h){
      const old=this.width;
      const d=Math.min(2,window.devicePixelRatio||1);
      this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);
      this.width=920*w/h;
      this.ctx.setTransform(this.canvas.width/this.width,0,0,this.canvas.height/920,0,0);
      if(old)for(const person of this.people)person.x*=this.width/old;
      this.sync();
    }
    sync(){
      if(!this.width||!this.models)return;
      if(!this.active||document.hidden||this.motion.matches){
        cancelAnimationFrame(this.raf);this.raf=0;
        if(this.motion.matches)this.ctx.clearRect(0,0,this.width,920);
        return;
      }
      if(!this.people.length){
        this.farDir=Math.random()<.5?1:-1;
        this.spawn(this.farDir,true);
        this.spawn(-this.farDir,true);
        this.next=random(2.6,4.2);
      }
      this.paint();
      if(!this.raf){
        this.last=performance.now();this.nextFrame=this.last+1000/60;
        this.raf=requestAnimationFrame(this.frame);
      }
    }
    spawn(dir,initial=false){
      const far=dir===this.farDir;
      const available=this.models.filter(f=>!this.people.some(p=>p.model===f)&&f!==this.lastModel);
      const model=available[Math.floor(Math.random()*available.length)];
      this.lastModel=model;
      const scale=(far ? .435 : .50)*random(.965,1.04);
      const stride=random(.62,.71)*(747-model.top);
      const edge=initial?random(.105,.155)*this.width:-125;
      this.people.push({model,scale,stride,dir,
        x:dir>0?edge:this.width-edge,
        ground:(far?705:762)+random(-10,10),
        phase:Math.random(),period:random(.94,1.21)
      });
      this.people.sort((a,b)=>a.ground-b.ground);
    }
    advance(dt){
      for(const p of this.people){
        const step=dt/p.period;
        p.phase=(p.phase+step)%1;
        p.x+=p.dir*step*p.stride*p.scale;
      }
      this.people=this.people.filter(p=>p.x>=-130&&p.x<=this.width+130);
      this.next-=dt;
      if(this.next>0&&this.people.length)return;
      // Keep an open path around each entrant. Opposing streams cross at
      // separate depths, with at most three figures in the station.
      const open=[-1,1].filter(dir=>!this.people.some(p=>
        p.dir===dir&&(dir>0?p.x:this.width-p.x)<435));
      if(this.people.length>=3||!open.length){this.next=.45;return}
      const dir=open[Math.floor(Math.random()*open.length)];
      this.spawn(dir);
      this.next=random(2.2,4.1);
    }
    paint(){
      const c=this.ctx;
      c.clearRect(0,0,this.width,920);
      for(const p of this.people)draw(c,p);
    }
  }
  window.Commuters=Commuters;
})();
