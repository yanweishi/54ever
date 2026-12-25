// 一教 · 收拾教室。All gestures are measured in the current illustration's coordinates.
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const mix=(a,b,t)=>a+(b-a)*t;
  const glide=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
  const ease=t=>t*t*(3-2*t);
  const near = (p,x,y,w,h) => Math.abs(p.x-x) <= w/2 && Math.abs(p.y-y) <= h/2;
  const rand = seed => () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296);
  const load = url => { const img = new Image(); img.src = url; return img; };
  const bag = load('art-gigbag.webp'), reed = load('art-chromatic.webp'), room = load('art-chalk.webp');
  const markup = [
    '<div class="tidy-page fading">',
    ' <div class="tidy-desk"><canvas aria-describedby="tidy-tip" role="application" tabindex="0"></canvas></div>',
    ' <div class="tidy-caption"><p class="tidy-hint" id="tidy-tip" role="status"></p>',
    ' <div class="tidy-beads" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>',
    '</div>',
    '<button type="button" class="tidy-restart" aria-label="重来这一步" title="重来这一步">',
    ' <svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12Q8 2 18 5C27 8 25 23 14 23Q8 23 5 17M5.4 5.9L4 12l6.4-.5"/></svg>',
    '</button>',
    '<div class="tidy-save" hidden><div class="tidy-alert" role="alertdialog" aria-labelledby="tidy-ask" aria-modal="true">',
    ' <span class="tidy-record" aria-hidden="true"></span>',
    ' <p id="tidy-ask">您是否要保存更改到文档<br>“未命名”？</p>',
    ' <button type="button">保存</button><button type="button">不保存</button></div></div>',
    '<div class="tidy-wheel" hidden role="status" aria-label="正在退出 Logic Pro">',
    ' <svg viewBox="-24 -24 48 48">'+['#ec2936','#fca70c','#f5e41c','#50c433','#16b9e4','#4268ec','#bb47e8'].map((h,i) =>
      '<path d="M0 0Q-5 -13 1 -25A25 25 0 0 1 20.2 -15Q6 -11 0 0" fill="'+h+'" transform="rotate('+(360*i/7)+')"/>').join('')+'</svg>',
    '</div><div class="tidy-dim"></div>'
  ].join('');
  const box = (g,x,y,w,h,r,fill,line,width=1) => {
    g.beginPath(); g.roundRect(x,y,w,h,r); g.fillStyle=fill; g.fill();
    if(line){ g.lineWidth=width; g.strokeStyle=line; g.stroke(); }
  };
  function circle(g,x,y,r,fill){
    g.beginPath(); g.arc(x,y,r,0,TAU); g.fillStyle=fill; g.fill();
  }
  function path(g,d,ink,w=2,fill){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(ink){g.lineWidth=w;g.strokeStyle=ink;g.stroke(p);}
  }
  function sprite(g,img,crop,x,y,w,h,shadow=false) {
    g.save();
    if(shadow){g.shadowColor='#47291642'; g.shadowBlur=15; g.shadowOffsetY=11;}
    g.drawImage(img,...crop,x-w/2,y-h/2,w,h);
    g.restore();
  }
  function glint(g,x,y,r) {
    g.save();g.translate(x,y);g.scale(r/10,r/10);
    path(g,'M0 -13Q1 -1 10 0Q1 1 0 13Q-1 1 -10 0Q-1 -1 0 -13Z','#b8732f',.9,'#ffdf79');
    g.restore();
  }
  // Dry mechanical foley, using the same mute state and output as the music box.
  function noise(audio) {
    let lastWipe=-Infinity;
    return (kind='click')=>{
      const ctx=audio?.ctx;
      if(audio?.muted || ctx?.state!=='running' || !audio._start)return;
      const now=ctx.currentTime, soft=kind==='wipe';
      // A rubbing stroke should never layer copies of the same sound.
      if(soft){
        if(now-lastWipe<.34)return;
        lastWipe=now;
      }
      const rate=ctx.sampleRate, buffer=ctx.createBuffer(1,Math.floor(rate*(soft?.14:.09)),rate);
      const a=buffer.getChannelData(0);let l=0;
      for(let i=0;i<a.length;i++){
        const t=i/rate, r=Math.random()*2-1;
        l+= (r-l)*(soft?.1:.55);
        if(soft) a[i]=l*Math.sin(Math.PI*i/a.length)**2;
        else {
          const u=t<.023?t:t-.023;
          a[i]=(.34*l+.45*Math.sin(u*TAU*(u===t?920:538))+.24*Math.sin(u*TAU*2040))*Math.exp(-138*u);
        }
      }
      audio._start(buffer,soft?.10:.18,now);
    };
  }
  let live=null;
  function mount({audio,onDone}={}) {
    const d=document.createElement('dialog');
    d.id='tidy';d.setAttribute('aria-label','收拾教室');d.innerHTML=markup;
    const el=sel=>d.querySelector(sel), desk=el('.tidy-desk'), cv=el('canvas'), page=el('.tidy-page');
    const reset=el('.tidy-restart'), tip=el('#tidy-tip'), dim=el('.tidy-dim'), save=el('.tidy-save');
    const wheel=el('.tidy-wheel'), g=cv.getContext('2d');
    const timers=new Set();
    // Each task owns its motion. New gestures can take over midway without
    // leaving a frame callback that paints over the following illustration.
    let frame=0,finish=null;
    function stopMotion(settle=false){
      cancelAnimationFrame(frame);
      const end=finish;finish=null;
      if(settle)end?.();
    }
    function animate(duration,paint){
      stopMotion();
      const start=performance.now();
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){paint(1);return;}
      finish=()=>paint(1);
      function tick(now){
        const t=clamp((now-start)/duration,0,1);
        if(t<1)frame=requestAnimationFrame(tick);else finish=null;
        paint(t);
      }
      tick(start);
    }
    let W,H,index=0,task,held=null,busy=true,closed=false;
    const after=(ms,fn)=>{
      const token=setTimeout(()=>{timers.delete(token);if(!closed)fn();},ms);
      timers.add(token);
    };
    const wake=()=>{audio?.unlock?.()?.catch?.(()=>{});};
    function size(){
      if(!W)return;
      const s=getComputedStyle(page), cw=page.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);
      const ch=page.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom)-el('.tidy-caption').offsetHeight;
      const scale=Math.max(.05,Math.min(cw/W,ch/H,1.16));
      desk.style.width=(W*scale)+'px';desk.style.height=(H*scale)+'px';
      if(!wheel.hidden)moveWheel(parseFloat(wheel.style.left),parseFloat(wheel.style.top));
    }
    function point(e) {
      const r=cv.getBoundingClientRect();
      return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
    }
    function release(){
      if(held!==null&&cv.hasPointerCapture(held))cv.releasePointerCapture(held);
      held=null;
    }
    function hit(label,x,y,w,h,fn) {
      const btn=document.createElement('button');
      btn.className='tidy-hit';btn.type='button'; btn.setAttribute('aria-label',label);
      Object.assign(btn.style,{left:(100*x/W)+'%',top:(100*y/H)+'%',width:(100*w/W)+'%',height:(100*h/H)+'%'});
      btn.onclick=e=>{if(!busy){wake();fn(e,btn);}};
      desk.append(btn);
    }
    function startStep(){
      release(); desk.querySelectorAll('.tidy-hit').forEach(e=>e.remove());
      stopMotion();
      dim.style.opacity=0; reset.disabled=false;tip.style.opacity=1;
      cv.style.cursor='default';cv.tabIndex=[2,4].includes(index)?-1:0;
      cv.setAttribute('aria-label',['吉他和琴包','板书和黑板擦','未命名的 Logic Pro 工程','半音口琴、盒子和抛光布','教室的三个灯开关'][index]);
      const narrow=page.clientWidth < 630 && page.clientHeight>page.clientWidth;
      [W,H]=[[narrow?750:960,734],[1090,narrow?755:605],[narrow?690:1070,615],[narrow?785:920,narrow?770:650],[820,395]][index];
      cv.width=2*W;cv.height=2*H;g.scale(2,2);
      g.lineJoin=g.lineCap='round';g.imageSmoothingQuality='high';
      d.querySelectorAll('.tidy-beads i').forEach((e,j)=>e.className=j===index?'here':j<index?'past':'');
      task=[guitar,board,studio,harp,switches][index]({
        g,W,H,cv,narrow,hit,dim,fx:noise(audio),showSave,done,animate,stopMotion,
        clear:()=>g.clearRect(0,0,W,H),hint:text=>{tip.textContent=text;size();}
      });
      size();busy=false;page.classList.remove('fading');
      if(cv.tabIndex===0)cv.focus({preventScroll:true});else desk.querySelector('button')?.focus({preventScroll:true});
    }
    function done(hold=560){
      if(busy)return;
      busy=true;release();reset.disabled=true;tip.style.opacity=0;
      if(index===4){
        dim.classList.add('black');
        after(1040,()=>{
          onDone?.();
          after(200,()=>{d.style.opacity='0';after(600,close);});
        });
        return;
      }
      after(index===2?0:hold,()=>{
        page.classList.add('fading');
        after(485,()=>{index++;startStep();});
      });
    }
    function showSave(){
      busy=true;save.hidden=false;reset.disabled=true;tip.style.opacity=0;
      desk.inert=true;save.querySelector('button').focus({preventScroll:true});
    }
    function moveWheel(x,y){
      wheel.style.left=clamp(x,24,d.clientWidth-24)+'px';
      wheel.style.top=clamp(y,24,d.clientHeight-24)+'px';
    }
    function spin(e){
      if(save.hidden||!wheel.hidden)return;
      const b=e.currentTarget.getBoundingClientRect();
      d.classList.add('waiting');
      after(180,()=>{save.hidden=true;});
      moveWheel(e.detail?e.clientX:b.left+b.width/2,e.detail?e.clientY:b.top+b.height/2);
      wheel.hidden=false;d.focus({preventScroll:true});
      after(3000,()=>{
        wheel.style.opacity=0;
        after(210,()=>{wheel.hidden=true;desk.inert=false;d.classList.remove('waiting');});
        busy=false;done();
      });
    }
    const observer=new ResizeObserver(()=>{
      if(held!==null){release();task.up?.(null,true);cv.style.cursor='default';}
      size();
    });
    function close(){
      if(closed)return;
      closed=true;stopMotion();release();observer.disconnect();timers.forEach(t=>clearTimeout(t));timers.clear();
      if(d.open)d.close();d.remove();if(live?.close===close)live=null;
    }
    d.addEventListener('cancel',e=>e.preventDefault());
    d.onkeydown=e=>{
      e.stopPropagation();
      if(e.repeat&&['Enter','Space'].includes(e.code)){ e.preventDefault(); return; }
      if(e.target===cv&&['Enter','Space'].includes(e.code)){
        e.preventDefault();if(!e.repeat&&!busy&&held===null){wake();task?.key?.();}
      }
    };
    d.onkeyup=e=>e.stopPropagation();
    d.oncontextmenu=e=>e.preventDefault();
    d.onpointermove=e=>{
      if(!wheel.hidden&&e.pointerType==='mouse'){
        moveWheel(e.clientX,e.clientY);
      }
    };
    reset.onclick=()=>{if(!busy)startStep();};
    save.querySelectorAll('button').forEach(b=>b.onclick=spin);
    cv.onpointerdown=e=>{
      if(busy||held!==null||e.button!==0||!task.down)return;
      e.preventDefault();wake();cv.focus({preventScroll:true});
      if(task.down(point(e))&&!busy){
        held=e.pointerId;cv.setPointerCapture(held);cv.style.cursor='grabbing';
      }
    };
    cv.onpointermove=e=>{
      if(busy)return;
      const p=point(e);
      if(held===e.pointerId)task.move?.(p);
      else if(held===null)cv.style.cursor=task.hover?.(p)||'default';
    };
    cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
      if(held!==e.pointerId||busy)return;
      const p=point(e);release();
      task.up?.(p,e.type!=='pointerup');
      cv.style.cursor=busy?'default':task.hover?.(p)||'default';
    };
    document.body.append(d);
    if(d.showModal)d.showModal();else d.setAttribute('open','');
    observer.observe(d);reset.disabled=true;
    Promise.all([bag,room,reed].map(image=>image.decode())).then(()=>{
      if(!closed)startStep();
    }).catch(()=>{
      if(closed)return;
      tip.textContent='插图加载失败，请重新载入';
      page.classList.remove('fading');
    });
    return {close};
  }
  let chalkLayer;
  window.Cleanup={
    start(options){live?.close();live=mount(options);},
    close(){live?.close();},
    get active(){return !!live;},
    get chalkPaths(){return chalkPaths;},
    get boardArt(){return room;},
    get rows(){return rows;},
    writeChalk(ctx,w,h) {
      if(!chalkLayer){
        const layer=document.createElement('canvas');
        layer.width=1090;layer.height=501;
        const ink=layer.getContext('2d');ink.lineCap=ink.lineJoin='round';
        writeChalk(ink,layer.width,layer.height);
        chalkLayer=layer;
      }
      ctx.drawImage(chalkLayer,0,0,w,h);
    }
  };


  function guitar({g,W,H,clear,hint,done,animate,stopMotion}) {
    const left=W*.276, right=W*.724, cy=H*.5;
    const home={x:left,y:cy};
    let guitarAt=home,grab,fit=0;
    const over=p=>near(p,guitarAt.x,guitarAt.y,320,664);
    // Borrow the opposite edge to leave a clean, uninterrupted outline.
    const lining=document.createElement('canvas');
    lining.width=380;lining.height=709;
    const ink=lining.getContext('2d');
    ink.drawImage(bag,895,10,380,709,0,0,380,709);
    ink.clearRect(341,549,39,80);
    ink.translate(378,0);ink.scale(-1,1);
    ink.drawImage(bag,895,559,37,80,0,549,37,80);
    ink.resetTransform();
    const welt='M190 23Q137 21 137 73C137 139 145 247 135 294C125 342 73 352 76 417C83 486 34 541 40 606Q46 681 132 684Q189 689 248 684Q332 681 338 606C345 539 298 487 305 417C308 352 255 342 245 294C235 247 243 139 243 73Q243 21 190 23Z';
    path(ink,welt,'#523737ed',10);
    path(ink,welt,'#906957b0',3);
    function draw(){
      clear();
      if(!grab&&guitarAt===home) {
        g.save();g.translate(W/2,cy-65);g.rotate(-.07);
        path(g,'M-47 6Q-9 -13 45 2M29 -14L47 2L26 11','#ae8c6c',2.7);
        path(g,'M-43 8Q-8 -9 43 2M34 -8L47 3L28 12','#dcc8ae',1.2);
        g.restore();
      }
      sprite(g,lining,[0,0,380,709],right,cy,352,656,true);
      const k=mix(.899,.813,fit);
      sprite(g,bag,[284,8,338,710],guitarAt.x,guitarAt.y,338*k,710*k,fit<1);
      if(fit>.72){
        const a=ease((fit-.72)/.28);
        glint(g,right+98,183,15*a);glint(g,right+130,159,8*a);
      }
    }
    function settle(accepted){
      const start=guitarAt,target=accepted?{x:right,y:cy+1}:home;
      const duration=235+Math.abs(target.x-start.x)*.28;
      animate(duration,t=>{
        guitarAt=t===1?target:glide(start,target,ease(t));
        fit=accepted?ease(t):0;
        draw();
      });
      if(accepted)done(duration+300);
    }
    hint('把吉他放进琴包');draw();
    return {
      hover:p=>over(p)?'grab':'',
      down(p){
        if(!over(p))return false;
        stopMotion();
        grab={dx:guitarAt.x-p.x,dy:guitarAt.y-p.y};draw();return true;
      },
      move(p){
        guitarAt={x:clamp(p.x+grab.dx,157,W-157),y:clamp(p.y+grab.dy,320,H-320)};
        draw();
      },
      up(p,cancelled){
        const a=grab;grab=null;
        settle(!cancelled && near({x:p.x+a.dx,y:p.y+a.dy},right,cy,344,384));
      },
      key(){
        stopMotion(true);
        settle(true);
      }
    };
  }

  // The chord forms follow the blackboard photograph. Each stroke is laid
  // down in several broken passes to keep the grain visible as it is rubbed.
  const chalkPaths={
    D:['M7 0Q9 28 3 57M3 0C54 1 67 49 3 57',50],
    G:['M41 12C34 -13 7 9 4 35S24 61 40 45M24 36L43 36L40 58',49],
    A:['M1 53Q24 22 34 3L37 58M11 38L39 33',45],
    B:['M10 2Q8 38 5 48M4 3C54 -9 43 9 7 27C61 15 39 35 4 52',44],
    E:['M35 3L10 3Q-9 64 32 51M9 25L26 23',38],
    F:['M9 1L4 53M9 2L36 3M2 23L31 21',39],
    m:['M2 45L3 32Q6 25 14 37Q24 19 30 44M15 35L15 41',36],
    '#':['M8 1L5 29M19 1L16 31M1 11L24 8M1 21L24 18',28],
    'ø':['M12 36C-1 36 0 54 10 54S24 37 12 36M0 59L22 32',27]
  };
  const rows=[
    [['D',.143],['#Fm',.374],['G',.602],['A',.741],['D',.878]],
    [['G',.16],['Bm',.355],['Em',.648],['A',.84]],
    [['#Fm',.157],['Bm',.391],['G',.655],['#Gø',.761,.68],['A',.857]],
    [['Em',.217],['A',.455],['D',.664]]
  ];
  function writeChalk(ctx,W,H) {
    const random=rand(212);
    rows.forEach((line,j)=>line.forEach(([chord,x,scale=1])=>{
      const textWidth=[...chord].reduce((v,k)=>v+chalkPaths[k][1],0);
      ctx.save();ctx.translate(W*x,H*(.14+j*.207)+random()*6);
      ctx.rotate(random()*.13-.066);
      ctx.scale(scale,scale*H/575);ctx.translate(-textWidth/2,0);
      for(const letter of chord){
        const [stroke,w]=chalkPaths[letter];
        ctx.save();ctx.translate(0,letter==='m'?7:0);ctx.rotate((random()-.5)*.16);
        for(let i=0;i<5;i++){
          ctx.save();ctx.translate(random()*2.2-1.1,random()*2.2-1.1);
          if(i>0)ctx.setLineDash([random()*5+2,random()*2+.15]);
          path(ctx,stroke,i?'#fffdf756':'#e9fffc3d',1.8+random()*2.3);ctx.restore();
        }
        ctx.restore();ctx.translate(w,0);
      }
      ctx.restore();
    }));
    ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#0008';
    for(let i=0;i<94000;i++)ctx.fillRect(random()*W,random()*H,1.35,1.35);
    ctx.restore();
  }
  function board({g,W,H,narrow,clear,hint,done,fx,animate,stopMotion}){
    const ink=document.createElement('canvas'), b=ink.getContext('2d',{willReadFrequently:true});
    const h=H-104, top=23, toolWidth=narrow?197:156;
    ink.width=W;ink.height=h;b.lineJoin=b.lineCap='round';
    writeChalk(b,W,h);
    const samples=[];
    const data=b.getImageData(0,0,W,h).data;
    for(let k=3;k<data.length;k+=12)if(data[k]>70)samples.push(k);
    let last=null,rest={x:.75*W,y:H-67},swept=0,pending=0,stroke=0;
    let pos=rest,tilt=0,alpha=1,reaching=false;
    function draw(){
      clear();
      sprite(g,room,[24,51,1488,622],W/2,top+h/2,W-24,h);
      g.globalAlpha=alpha;g.drawImage(ink,0,top);g.globalAlpha=1;
      g.save();g.translate(pos.x,pos.y);g.rotate(mix(.048,-.13,tilt));
      sprite(g,room,[102,765,454,197],0,0,toolWidth,toolWidth*.44,true);
      g.restore();
    }
    function putBack(finished){
      const from=pos,angle=tilt;
      last=null;reaching=false;
      animate(255,t=>{
        pos=glide(from,rest,ease(t));tilt=angle*(1-ease(t));
        if(finished)alpha=1-t;
        draw();
      });
    }
    function check(){
      const a=b.getImageData(0,0,W,h).data;
      let count=0;
      for(const k of samples)if(a[k]>70)count++;
      if(count>samples.length*.081)return false;
      putBack(true);done();return true;
    }
    function erase(p){
      const end=toolWidth*.53;
      const to={x:clamp(p.x,end,W-end),y:clamp(p.y,top+33,top+h-27)}, from=last||to;
      const distance=Math.hypot(to.x-from.x,to.y-from.y);
      b.save();b.globalCompositeOperation='destination-out';b.translate(0,-top);
      const steps=Math.ceil(distance/19)||1;
      for(let i=1;i<=steps;i++){
        const k=i/steps;
        b.save();b.translate(from.x+(to.x-from.x)*k,from.y+(to.y-from.y)*k);
        b.rotate(-.13);
        box(b,-toolWidth*.51,-toolWidth*.26,toolWidth*1.02,toolWidth*.52,16,'#000');
        b.restore();
      }
      b.restore();last=to;
      if(!reaching){pos=to;tilt=1;draw();}
      stroke+=distance;
      if(stroke>toolWidth*.43){fx('wipe');stroke=0;}
      pending+=distance;
      if(pending>175){pending=0;check();}
    }
    hint('用黑板擦擦去和弦');draw();
    return {
      hover:()=> 'grab',
      down(p){
        stopMotion();
        const from=pos,angle=tilt;
        reaching=true;stroke=0;erase(p);
        animate(100,t=>{
          const k=1-(1-t)**2;
          pos=glide(from,last,k);tilt=mix(angle,1,k);reaching=t<1;draw();
        });
        return true;
      },move:erase,
      up(){if(!check())putBack(false);},
      key(){
        stopMotion(true);
        const row=swept++,y=top+h*(.166+row*.205);
        const from=pos;
        fx('wipe');
        animate(560,t=>{
          const p=ease(clamp((t-.25)/.75,0,1)),x=row%2?W*(1-p):W*p;
          const target={x:clamp(x,toolWidth*.54,W-toolWidth*.54),y};
          tilt=ease(Math.min(1,t*4));pos=glide(from,target,tilt);
          if(t>=.25)b.clearRect(row%2?x:0,0,W*p,h*(.29+.215*row));
          draw();if(t===1&&!check())putBack(false);
        });
      }
    };
  }


  function studio({g,W,H,hit,narrow,hint,showSave,fx}) {
    const seed=rand(96), left=narrow?164:210, right=W-36, length=right-left;
    const label=(str,x,y,size=15,color='#e7e5e5',align='left',weight='500')=>{
      g.fillStyle=color;g.textAlign=align;
      g.font=weight+' '+size+'px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif';
      g.fillText(str,x,y);
    };
    const rule=(x,y,x2,y2,ink='#252631',w=1.3)=>path(g,'M'+x+' '+y+'L'+x2+' '+y2,ink,w);
    const title='#43434b';
    g.save();g.shadowColor='#301a1c35';g.shadowBlur=24;g.shadowOffsetY=13;
    box(g,14,14,W-28,H-33,23,'#171720','#57453e',2.5);g.restore();
    box(g,24,24,W-48,H-54,16,'#282830','#87726a',1.5);
    g.save();g.beginPath();g.roundRect(30,30,W-60,H-67,12);g.clip();
    box(g,30,30,W-60,H-65,3,'#393a43');
    box(g,30,30,W-60,53,0,title);
    label('未命名  —  Logic Pro',W/2,65,narrow?22:18,'#ece8df','center',600);
    const radius=narrow?16:12;
    [0,1,2].forEach(i=>{
      const x=60+i*(narrow?42:35);
      circle(g,x,57,radius+1.8,'#392f37');
      circle(g,x,56,radius,['#ff6055','#f8be4a','#5bc575'][i]);
      if(!i)path(g,'M55 51l10 10m0 -10l-10 10','#762626',2.8);
    });
    // Transport bar, LCD and the start of the arrange view.
    box(g,30,83,W-60,69,0,'#595963','#202126');
    let x=narrow?50:167;
    g.save();g.translate(x,117);
    if(!narrow){
      box(g,-119,-18,78,36,6,'#44454b','#35333a');
      path(g,'M-110 -9h20v17h-20zM-110 -2h20M-103 -8v16M-76 -8v16m7 -16v16m7 -16v16m-18 -12h8m-2 8h8m-1 -6h8','#efeee5',1.9);
    }
    box(g,0,-20,162,40,6,'#44434b','#303038',1.6);
    for(let i=1;i<5;i++)rule(32*i,-19,32*i,19,'#323039');
    path(g,'M7 0L16 -7V7ZM16 0l9 -7V7ZM57 0L48 -7V7ZM48 0L39 -7V7ZM73 -7h14V7H73Z',null,0,'#e6e6e7');
    path(g,'M107 -9L120 0L107 9Z',null,0,'#aee8af');circle(g,144,0,7.2,'#f35a57');
    g.restore();
    const lcdWidth=narrow?302:374, lcdX=x+178;
    box(g,lcdX,90,lcdWidth,54,6,'#202631','#111220',1.8);
    [
      ['013   2   1','小节    拍    格'], ['84','速度'], ['4 / 4','D 大调']
    ].forEach(([value,name],i)=>{
      const cx=lcdX+lcdWidth*[.22,.595,.855][i];
      if(i>0)rule(lcdX+lcdWidth*(i===1?.45:.733),94,lcdX+lcdWidth*(i===1?.45:.733),141,'#616b7a');
      label(value,cx,117,21,'#e0ebfb','center'); label(name,cx,135,11,'#bdcedc','center');
    });
    const meterW=narrow?60:102, meterX=W-(narrow?110:187);
    box(g,meterX,112,meterW,8,3,'#24232a');
    box(g,meterX,112,meterW*.69,8,3,'#8ab289');circle(g,meterX+meterW*.69,116,8,'#d5d3d1');
    box(g,30,152,W-60,37,0,'#373741');
    rule(left,152,left,571,'#171720',2);
    label('轨道',52,176,15);
    const bars=16, cell=length/bars, step=75;
    for(let i=0;i<bars;i++){
      const x=left+cell*i;
      label(''+(i+1),x+6,171,13);
      for(let j=0;j<4;j++){
        const px=x+j*cell/4;
        rule(px,180+(j%2)*4,px,188,'#7e7d83');
      }
      rule(x,189,x,565,i%4===0?'#191a23':'#2a2a33');
    }
    const tracks=[
      ['木吉他','#4788e4','guitar',[[0,4],[4,8],[12,4]]],
      ['木吉他','#596cd1','guitar',[[2,6],[8,7.5]]],
      ['人声','#c15b79','mic',[[.5,3],[4,4],[8,6]]],
      ['口琴','#359caa','harp',[[0,2],[6,2],[10,6]]],
      ['钢琴','#62a464','piano',[[0,8],[8,8]]]
    ];
    tracks.forEach(([name,dye,type,regions],idx)=>{
      const y=189+idx*step;
      box(g,30,y,left-30,step,0,idx===2?'#73757c':'#53545e','#282731',1.2);
      box(g,30,y,6,step-1,0,dye);
      g.save();g.translate(64,y+step/2);
      if(type==='mic'){
        g.rotate(.34);box(g,-5,-4,10,25,3,'#e8d4d3','#393342',2);
        circle(g,0,-10,10.5,'#d1bcc0');path(g,'M-8 -9H8M-5 -14H6M-4 7H4','#4d4249',1.5);
      }else if(type==='guitar'){
        g.rotate(.64);
        path(g,'M-7 1C-4 -5 6 -6 8 0C10 5 6 8 11 12C20 29 -18 31 -11 12Q-7 8 -7 1Z','#412f32',1.8,idx?'#c7804a':'#ecb76d');
        box(g,-3,-17,6,23,1,'#5c3933');box(g,-4,-25,8,11,3,'#9c5d3f','#3b2b34');
        circle(g,0,8,4.5,'#563630');
      }else if(type==='piano'){
        box(g,-19,-11,38,22,2,'#f9efdc','#222331',2);
        for(let i=0;i<6;i++){
          rule(-14+i*5.4,-10,-14+i*5.4,10);
          if(i!==2)box(g,-15.6+i*5.4,-10,3.5,12,0,'#252435');
        }
      }else{
        g.rotate(-.24);box(g,-20,-7,40,16,4,'#bfbec0','#353036',2);
        for(let i=-16;i<=16;i+=4)box(g,i,2,2.5,4,.5,'#383137');
      }
      g.restore();
      const tx=narrow?89:96;
      label(name,tx,y+27,narrow?15:16,'#f3ece9','left',600);
      ['M','S','R'].forEach((s,i)=>{
        const x=tx+i*21;
        box(g,x,y+38,19,18,3,i===2&&idx===2?'#bc4c48':'#43434b','#39363c');
        label(s,x+9,y+51,11,'#fffbf1','center');
      });
      if(!narrow){circle(g,182,y+41,14,'#323039');circle(g,182,y+40,11,'#4a4953');rule(182,y+30,182,y+35,'#f4e7cb',2);}
      rule(left,y,right,y,'#1c1d24',1.8);
      regions.forEach(([offset,n])=>{
        const x=left+2+length*offset/16, w=length*n/16-3.4;
        box(g,x,y+4,w,step-8,6,dye,'#1e1f29',1.3);
        box(g,x+.5,y+4,w-1,19,[6,6,0,0],'#1d203853');
        label(name+' '+(idx+1),x+5,y+18,12,'#fcf8ef');
        if(type==='piano'){
          for(let a=7;a<w-17;a+=11){
            const h=y+31+Math.floor(seed()*7)*3.7;
            box(g,x+a,h,9,2.5,1,'#122f25');box(g,x+a,h+6,9,2.5,1,'#112e24');
          }
        }else{
          for(let j=4;j<w-4;j+=1.65){
            const level=.27+.73*Math.sin(Math.PI*j/(65+idx*5))**2;
            const high=(4+seed()*15)*level,low=(4+seed()*16)*level;
            rule(x+j,y+46-high,x+j,y+46+low,'#111b36ba',1.36);
          }
        }
      });
    });
    const head=left+length*.749;
    rule(head,184,head,562,'#fff3cf',1.85);
    g.save();g.translate(head,177);
    path(g,'M-7 0H7V8L0 15L-7 8Z',null,0,'#fff6d4');g.restore();
    // Broken diagonal hatching keeps the interface inside the sketchbook.
    g.lineWidth=.75;
    for(let i=0;i<42000;i++){
      const x=seed()*W,y=seed()*H;
      g.strokeStyle=i%2?'#ffdcb020':'#17132a27';
      g.beginPath();g.moveTo(x,y);g.lineTo(x+4+seed()*7,y-3-seed()*7);g.stroke();
    }
    g.restore();
    hit('关闭 Logic Pro',21,21,narrow?77:68,67,()=>{fx();showSave();});
    hint('点左上角的红叉，退出 Logic Pro');
  }


  function harp({g,W,H,narrow,clear,hint,done,fx,animate,stopMotion}) {
    const cx=.352*W,cy=H*(narrow?.304:.278),cw=W*.606,ch=cw*.573;
    const clothHome={x:W*.823,y:cy+12},instrumentHome={x:W/2,y:H*.757};
    const tucked={x:cx+1,y:cy+ch*.218},clothSize=.212*W;
    let object,offset,cloth=clothHome,metal=instrumentHome,inside=false,shut=0,fit=0;
    const areas=new Set();
    const clean=()=>areas.size>=11;
    const width=()=>mix(W*.59,cw*.834,fit);
    const toolAt=p=>!clean()&&near(p,cloth.x,cloth.y,clothSize*1.2,clothSize*1.2)?'cloth':
      !inside&&near(p,metal.x,metal.y,width()*1.05,width()*.34)?'metal':'';
    function draw(){
      clear();
      const hinge=cy+ch*.045;
      if(shut<1){
        g.save();
        // Fold the lining towards the hinge before the outer cover swings down.
        const open=Math.max(0,1-2*shut);
        if(open>0)sprite(g,reed,[29,55,782,249],cx,hinge-.2725*ch*open,cw,.545*ch*open,true);
        g.globalAlpha=1-ease(Math.max(0,(shut-.85)/.15));
        sprite(g,reed,[29,304,782,207],cx,hinge+.2275*ch,cw,.455*ch,true);
        if(object==='metal'){
          g.save();g.setLineDash([10,8]);
          box(g,tucked.x-cw*.438,tucked.y-ch*.17,cw*.876,ch*.34,15,'#ffc86727','#ffe09a',3);
          g.restore();
        }
        const w=width();
        sprite(g,reed,[62,552,1133,279],metal.x,metal.y,w,w*.246,fit<1);
        if(!clean()){
          // Fingerprints disappear where the cloth has actually passed.
          g.save();g.translate(metal.x,metal.y);
          for(let j=0;j<12;j++){
            if(areas.has(j))continue;
            const x=w*(-.388+j*.065), y=w*(-.035+.015*Math.sin(j*6.7));
            g.beginPath();g.ellipse(x,y,w*.043,w*.038,.4,0,TAU);
            g.fillStyle='#8263461c';g.fill();
          }
          g.restore();
        } else if(shut<.5) {
          glint(g,metal.x+w*.264,metal.y-w*.076,19);
          glint(g,metal.x+w*.325,metal.y-w*.132,9);
          glint(g,metal.x-w*.348,metal.y-w*.037,10);
        }
        g.restore();
      }
      if(shut>.5){
        const f=2*shut-1;
        sprite(g,reed,[55,882,1130,317],cx,hinge+ch*.185*f,cw,ch*.51*f,true);
        if(shut>.9){glint(g,cx+cw*.38,cy-ch*.075,140*(shut-.9));glint(g,cx+cw*.423,cy-ch*.15,70*(shut-.9));}
      }
      const s=clothSize;
      g.save();g.translate(cloth.x,cloth.y);g.rotate(.085);
      sprite(g,reed,[843,104,384,368],0,0,s,s*.96,true);g.restore();
    }
    function update(){
      if(inside&&clean())return;
      hint(inside?'用抛光布擦亮盒里的口琴':clean()?'把口琴放进保护盒':'擦亮口琴，放进保护盒');
      draw();
    }
    function settle(){
      const start=metal,towel=cloth,end=inside?tucked:instrumentHome;
      const from=fit,closing=inside&&clean(),ms=closing?650:250;
      object='';update();
      animate(ms,t=>{
        const p=ease(Math.min(1,t*ms/250));
        cloth=glide(towel,clothHome,p);metal=glide(start,end,p);
        fit=mix(from,inside?1:0,p);
        if(closing)shut=ease(Math.max(0,(t*ms-250)/400));
        if(t===1&&inside)fx();
        draw();
      });
      if(closing)done(960);
    }
    function polish(to) {
      const start=cloth;
      const n=Math.max(1,Math.ceil(Math.hypot(start.x-to.x,start.y-to.y)/16));
      for(let j=1;j<=n;j++){
        const x=start.x+(to.x-start.x)*j/n, y=start.y+(to.y-start.y)*j/n;
        if(!near({x,y},metal.x,metal.y,width()+.42*clothSize,.23*width()+.56*clothSize))continue;
        for(let i=0;i<12;i++){
          const dx=width()*(-.388+i*.065);
          if(Math.abs(x-metal.x-dx)<clothSize*.418)areas.add(i);
        }
        fx('wipe');
      }
      cloth=to;
    }
    update();
    return {
      hover:p=>toolAt(p)?'grab':'',
      down(p){
        stopMotion(true);
        object=toolAt(p);
        if(!object)return false;
        const pos=object==='metal'?metal:cloth;
        offset={x:pos.x-p.x,y:pos.y-p.y};draw();return true;
      },
      move(p){
        const dx=object==='metal'?width()*.5:clothSize*.55;
        const dy=object==='metal'?width()*.13:clothSize*.52;
        const next={x:clamp(p.x+offset.x,dx,W-dx),y:clamp(p.y+offset.y,dy,H-dy)};
        if(object==='metal')metal=next;
        else if(!clean())polish(next);
        else cloth=next;
        draw();
      },
      up(p,cancelled){
        if(object==='metal'){
          inside=!cancelled&&near({x:p.x+offset.x,y:p.y+offset.y},cx,cy,cw*1.055,ch*1.29);
        }
        settle();
      },
      key(){
        stopMotion(true);
        if(clean()){inside=true;settle();return;}
        const next=Array.from({length:12},(_,i)=>i).filter(i=>!areas.has(i)).slice(0,4);
        const from=cloth;
        const at=i=>({x:metal.x+width()*(-.388+i*.065),y:metal.y});
        animate(380,t=>{
          const u=clamp((t-.47)/.53,0,1);
          cloth=t<.47?glide(from,at(next[0]),ease(t/.47)):glide(at(next[0]),at(next.at(-1)),ease(u));
          if(t>=.47){
            next.forEach((area,i)=>{if(i<=u*next.length)areas.add(area);});
            fx('wipe');
          }
          draw();if(t===1)settle();
        });
      }
    };
  }
  function switches({g,W,H,hit,clear,hint,fx,done,dim,animate}) {
    const lit=[true,true,true],size=220,y=H/2;
    const level=[1,1,1];
    const center=i=>W/2+(i-1)*(size+6);
    function draw(){
      clear();
      lit.forEach((_,i)=>{
        const x=center(i);
        g.save();g.beginPath();g.roundRect(x-size/2,y-size/2,size,size,17);g.clip();
        sprite(g,room,[1126,713,276,276],x,y,size,size);
        g.globalAlpha=level[i];
        sprite(g,room,[692,713,276,276],x,y,size,size);
        g.restore();
        if(level[i]){
          g.save();g.globalAlpha=level[i];g.shadowColor='#f5a544';g.shadowBlur=12;
          box(g,x-14,y-67,28,5,3,'#ffc05a','#ac7941',1);
          box(g,x-11,y-66,22,2,1,'#ffefba');
          g.restore();
        }
      });
    }
    lit.forEach((_,i)=>hit('第'+['一','二','三'][i]+'盏灯',center(i)-size/2,y-size/2,size,size,(_,btn)=>{
      lit[i]=!lit[i];btn.setAttribute('aria-pressed',String(!lit[i]));fx();
      const start=level.slice();
      animate(125,t=>{
        lit.forEach((on,j)=>level[j]=mix(start[j],Number(on),ease(t)));
        draw();
      });
      const num=lit.filter(Boolean).length;
      dim.style.opacity=[.54,.35,.16,0][num];
      if(!num)done();
    }));
    hint('关掉三盏灯');draw();
  }
})();

