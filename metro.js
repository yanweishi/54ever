// +54ever · 地铁站. Rigid paper cutouts with a shoulder, elbow and waist hinge.
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {piece,hinge,sleeve}=window.PaperJoints;
  const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  // All dimensions refer to the unscaled atlas. Height excludes the raised hand.
  // 三文鱼 steadies the phone with his left hand. Only the raised right
  // sleeve articulates. Reduce torso roll to keep his framing nearly level.
  const filming={name:'三文鱼',axis:522,crown:90,sole:1504,hip:878,offset:-36,height:509,
      shoulder:[406,414],elbow:[328,298,59],sway:.026,bias:.14,travel:.635,bend:.56,
      lift:40,reach:1.065,
      feet:'M375 896H666L686 1528H342Z',
      body:'M362 42H774V932H320V509L374 476L354 419Q342 383 412 338L400 317L382 249Z',
      arm:'M90 12H315L411 340Q464 417 427 458Q386 501 346 450L132 168Z'};
  const roc={name:'roc',axis:1228,crown:49,hip:588,offset:227,height:529,
      shoulder:[1136,265],elbow:[1062,174,40],sway:.062,bias:.254,travel:.55,bend:.62,
      feet:'M1129 600H1325L1347 1017H1100Z',
      body:'M1121 25H1397L1424 460L1375 644H1083V489L1126 339L1106 270Q1102 242 1139 215L1171 194L1117 138Z',
      arm:'M908 1H1038L1141 218Q1186 266 1147 292Q1120 314 1087 282L922 128Z'};
  function cut(img,f){
    return {...f,feet:piece(img,f.feet),body:piece(img,f.body),arm:sleeve(img,f,f.bend)};
  }

  // Use the original head down to the scarf, with the lowered arm from
  // the separate puppet. The chin is the registration point on both sheets.
  function cutAlt(img,sheet){
    return {name:'alt',axis:388,crown:55,sole:1507,hip:1063,offset:-286,height:465,sway:.012,
      feet:piece(img,'M253 1095H515L535 1520H235Z'),
      head:piece(sheet,'M203 120H433V294L337 294L333 306Q313 319 294 308L292 295L254 295L218 265L207 245Z'),
      body:piece(img,'M130 318L292 301L345 295L380 309L432 298L486 297L572 320H669V1141H130Z'),
      cuff:piece(img,'M734 390H788L797 403Q815 415 838 403L846 390H884V662H734Z'),
      palm:piece(img,'M750 259H888V395L849 396L838 407Q817 418 791 407L780 395H750Z')
    };
  }
  function chestWave(c,f,pose){
    f.body(c);
    c.save();
    c.translate(388,318);c.scale(1.73,1.73);c.translate(-313,-300);
    f.head(c);
    c.restore();
    // The elbow stays tucked in, while the wrist sweeps across the chest.
    const elbow=.50+.208*pose;
    c.translate(232,636);c.rotate(elbow);c.translate(-810,-596);
    c.save();
    hinge(c,817,405,-elbow-.04+.41*pose);
    f.palm(c);
    c.restore();
    f.cuff(c);
  }
  function highWave(c,f,pose){
    c.save();
    // To viewer-left the arm is straight. On the right the forearm carries
    // the hand further over the head, avoiding a sleeve across the face.
    const angle=f.bias+pose*f.travel*(pose>0 ? .61 : 1);
    c.translate(0,-(f.lift||20)*Math.max(0,pose));
    hinge(c,...f.shoulder,angle);
    if(f.reach){
      const [x,y]=f.shoulder;
      c.translate(x,y);c.scale(f.reach,f.reach);c.translate(-x,-y);
    }
    f.arm(c,Math.max(0,pose));
    c.restore();
    f.body(c);
  }
  function person(c,f,x,zoom,pose){
    const sole=f.sole||997;
    const scale=f.height*zoom/(sole-f.crown);
    c.save();c.translate(x,864);
    c.fillStyle='#47374845';
    c.beginPath();c.ellipse(0,0,74*zoom,5*zoom,0,0,Math.PI*2);c.fill();
    c.fillStyle='#38283b63';
    for(const dx of [-32,31]){
      c.beginPath();c.ellipse(dx*zoom,-zoom,31*zoom,3*zoom,0,0,Math.PI*2);c.fill();
    }
    c.scale(scale,scale);c.translate(-f.axis,-sole);
    f.feet(c);
    hinge(c,f.axis,f.hip,f.sway*pose);
    if(f.palm)chestWave(c,f,pose);
    else highWave(c,f,pose);
    c.restore();
  }
  function fit(canvas,w,h){
    const d=Math.min(devicePixelRatio||1,3);
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    const c=canvas.getContext('2d');
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    c.imageSmoothingQuality='high';
    return c;
  }

  const stops=[0,-1,0,1], travelMs=192;
  class Metro{
    constructor(motion){
      this.motion=motion;
      this.last=-Infinity;this.index=0;this.active=false;this.down=false;
      this.position=0;this.origin=0;this.raf=0;
      this.traffic=new Commuters($('pedestrians'),motion);
      this.bg=new Image();this.sheet=new Image();this.alt=new Image();this.phone=new Image();
      this.bg.src='art-concourse.webp';this.sheet.src='art-waving.webp';
      this.alt.src='art-alt.webp';
      this.phone.src='art-phone.webp';
      this.ready=Promise.all([this.bg.decode(),this.sheet.decode(),this.alt.decode(),this.phone.decode(),this.traffic.ready]).then(()=>{
        this.people=[cutAlt(this.alt,this.sheet),cut(this.phone,filming),cut(this.sheet,roc)];
        this.resize();
      });
    }
    setActive(active){
      this.active=active;
      this.traffic.setActive(active);
    }
    resize(){
      if(!this.active)return;
      const w=$('station').clientWidth,h=$('station').clientHeight;
      if(!w||!h)return;
      const b=$('cap').clientWidth;
      this.button=fit($('cap'),b,b);
      this.button.scale(b/240,b/240);
      this.cast=fit($('choir'),w,h);
      this.cast.scale(h/920,h/920);
      this.width=w/h*920;
      const bg=fit($('hall'),w,h);
      if(this.people){
        const bw=Math.max(w,h*1710/920);
        bg.drawImage(this.bg,(w-bw)/2,0,bw,h);
      }
      this.traffic.resize(w,h);
      this.drawn=undefined;
      this.paint(performance.now());
    }
    phase(now){
      if(this.motion.matches||this.last===-Infinity)return this.index;
      // Retiming from the actual fractional phase keeps every intermediate
      // quarter turn, even when two button strikes land in the same frame.
      const t=Math.max(0,Math.min(1,(now-this.last)/travelMs));
      return this.origin+(this.index-this.origin)*t;
    }
    paint(now){
      if(!this.active||!this.button)return;
      const elapsed=Math.max(0,now-this.last),reduce=this.motion.matches;
      const cap=reduce?Number(this.down):this.down?1:1-ease((elapsed-70)/145);
      this.button.clearRect(0,0,240,240);
      window.drawRedButton(this.button,cap);
      const phase=this.phase(now),quarter=Math.floor(phase);
      const from=stops[quarter%4],to=stops[(quarter+1)%4];
      this.position=from+(to-from)*ease(phase-quarter);
      if(!this.people||this.drawn===this.position)return;
      this.drawn=this.position;
      const c=this.cast;
      c.clearRect(0,0,this.width,920);
      const zoom=Math.min(1,this.width/1030);
      for(const f of this.people)person(c,f,this.width/2+f.offset*zoom,zoom,this.position);
    }
    hit(){
      if(!this.active)return;
      const now=performance.now();
      this.origin=this.phase(now);
      this.index++;
      this.last=now;
      this.paint(this.last);
      if(!this.raf&&!this.motion.matches){
        const frame=now=>{
          this.paint(now);
          this.raf=(this.active&&now-this.last<230)?requestAnimationFrame(frame):0;
        };
        this.raf=requestAnimationFrame(frame);
      }
    }
    release(){
      this.down=false;
      this.paint(performance.now());
    }
    settle(){
      cancelAnimationFrame(this.raf);this.raf=0;
      this.last=-Infinity;
      this.release();
    }
    reset(){
      this.index=0;
      this.settle();
    }
  }
  window.Metro=Metro;
})();
