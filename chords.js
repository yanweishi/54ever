// 一教 · 逐格听辨。书写、演奏全景和后面的擦黑板共用同一份手迹。
(() => {
  'use strict';
  const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const mobile=matchMedia('(max-width:600px) and (max-aspect-ratio:1/1),(max-aspect-ratio:3/4)');
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  const slots=Cleanup.rows.flatMap((row,j)=>row.map(([name,x,size=1])=>({name,x,size,y:.193+.201*j})));
  const cards=['D','Em','#Fm','G','#Gø','A','Bm'];
  const forms=new Map();
  // Measure the actual chalk pen paths. A tiny pen lift between subpaths
  // moves the fingers without joining the two strokes.
  function lettering(name){
    if(forms.has(name))return forms.get(name);
    let width=0,total=0,paths=[],svg='';
    for(const letter of name){
      const [d,w]=Cleanup.chalkPaths[letter],y=letter==='m'?7:0;
      svg+='<path transform="translate('+width+' '+y+')" d="'+d+'"/>';
      for(const stroke of d.match(/M[^M]+/g)){
        const measurer=document.createElementNS('http://www.w3.org/2000/svg','path');
        measurer.setAttribute('d',stroke);
        const length=measurer.getTotalLength();
        paths.push({x:width,y,ink:new Path2D(stroke),measurer,length,at:total});
        total+=length+12;
      }
      width+=w;
    }
    const result={width,total:total-12,paths,svg};
    forms.set(name,result);return result;
  }
  function card(name){
    const button=document.createElement('button');
    button.type='button';button.dataset.chord=name;
    button.setAttribute('aria-label',name);
    const {width,svg}=lettering(name),k=Math.min(.73,87/width);
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 120 108" fill="none" stroke-linejoin="round" stroke-linecap="round">'+
      '<path class="stock" d="M7 4Q57 1 112 4Q118 4 117 10L115 99Q115 104 109 104L8 105Q2 104 3 99L4 10Q4 4 7 4Z" stroke="#987760" fill="#fff8e8" stroke-width="1.8"/>'+
      '<path d="M6 9L6 98M7 102L113 101M8 6Q61 1 111 6M114 14L113 94" stroke="#a77d59" opacity=".54"/>'+
      '<path d="M7 36L40 5M8 29L36 5M8 24L29 6M7 18L24 6M8 13L17 6M8 44L48 6M72 101L115 67M81 101L114 72M87 101L113 78M94 101L115 82M99 101L114 88M106 101L113 93" stroke="#d5a259" stroke-width="2" opacity=".26"/>'+
      '<g transform="translate('+(60-width*k/2)+' '+(54-29*k)+') scale('+k+')" stroke="currentColor" stroke-width="4.9">'+svg+'</g>'+
      '<path class="mark" d="M29 86Q59 80 87 85L42 88" stroke="currentColor" stroke-width="2.5" opacity="0"/></svg>';
    return button;
  }
  // Draw the fingers and blue jacket once. Its origin is the chalk tip.
  function makeHand(){
    const image=document.createElement('canvas');image.width=590;image.height=1080;
    const c=image.getContext('2d');c.translate(22,21);c.scale(1.25,1.25);c.lineCap=c.lineJoin='round';
    let seed=183;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function patch(d,fill,hatch,n=0){
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(n){
        c.save();c.clip(p);c.lineWidth=1.2;
        for(let i=0;i<n;i++){
          const x=rand()*(n>1500?420:174),y=rand()*(n>1500?780:159);
          c.strokeStyle=i%3?hatch:'#ffefd83b';
          c.beginPath();c.moveTo(x,y);c.lineTo(x-rand()*16-4,y+rand()*27+6);c.stroke();
        }
        c.restore();
      }
      c.strokeStyle=fill?'#473438':'#974b3dc2';c.lineWidth=fill?2.25:1.5;c.stroke(p);
    }
    patch('M81 98L121 81Q149 116 173 146L121 178Z','#efb593','#b4563729',260);
    patch('M39 23Q50 3 70 10L108 35Q127 49 131 84L146 112L103 143Q84 117 65 109Q37 99 27 74L22 57Z','#ffd7b5','#b557351d',480);
    patch('M31 38Q48 28 68 58L75 80Q68 93 56 83L37 59Q24 60 25 48Z','#edaa8a','#c0734a35',200);
    patch('M27 51Q16 28 41 11Q56 0 73 14L99 37Q82 31 71 40L51 28L39 42Z','#ffdcbc','#b34c3329',260);
    patch('M19 58Q39 53 45 63L60 80Q61 93 49 92Q46 105 32 95L19 82Q8 68 19 58Z','#ffcfac','#c6733c24',190);
    patch('M20 74Q30 72 48 92M27 51L33 43M93 23L84 22M64 45L69 40');
    patch('M2 0L71 39Q74 45 65 51L-2 6Z','#f9f3df','#c7b6984b',90);
    patch('M37 47Q15 39 16 25Q21 16 34 22L53 31Q82 33 94 57Q102 62 119 78L107 107Q75 109 60 87Q47 58 37 47Z','#ffd5b1','#bc643221',360);
    patch('M22 30Q24 21 32 24L42 29L35 40M52 34L49 42M97 98L108 94M47 20L53 16');
    patch('M95 127Q118 112 145 94L169 130L121 165Z','#f8f0df','#6a4a552f',170);
    patch('M85 143L154 105Q171 102 180 133L203 183L221 226L426 808L166 803L109 221Q94 210 95 182Z','#303950','#19193273',4400);
    patch('M96 168L176 126M102 174L171 133M106 207L145 177M162 166L199 172M142 211L197 181M112 221L150 194');
    patch('M120 163a5 5 0 1 0 .01 0M125 180a5 5 0 1 0 .01 0','#c3a47e');
    return image;
  }
  let hand,session;
  function mount({audio,onDone}){
    const d=document.createElement('dialog');d.id='chord-game';d.setAttribute('aria-label','填和弦');
    d.innerHTML='<canvas role="img"></canvas><p role="status" tabindex="-1" autofocus></p><div role="group" aria-label="和弦卡" class="cards"></div>';
    const cv=d.querySelector('canvas'),ctx=cv.getContext('2d'),tip=d.querySelector('p'),tray=d.querySelector('.cards');
    const buttons=cards.map(card);tray.append(...buttons);
    let index=0,errors=0,busy=false,silent=!!audio?.muted,closed=false,frame=0,finish=0,remove=0,W,H;
    hand??=makeHand();

    function drawWord(s,i,progress){
      const {width,total,paths}=lettering(s.name),angle=Math.sin(32*i+.2)*.045;
      const k=s.size*(mobile.matches?1.18:1),distance=progress*total;
      let tx=0,ty=0;
      ctx.save();ctx.translate(s.x*W,s.y*H);ctx.rotate(angle);ctx.scale(k,k);ctx.translate(-width/2,-29);
      for(const part of paths){
        const n=distance-part.at;
        if(n<0){
          const lift=ease(1+n/12);
          if(lift>0){
            const start=part.measurer.getPointAtLength(0);
            tx=mix(tx,part.x+start.x,lift);ty=mix(ty,part.y+start.y,lift)-10*lift*(1-lift);
          }
          break;
        }
        const end=part.measurer.getPointAtLength(Math.min(n,part.length));
        tx=part.x+end.x;ty=part.y+end.y;
        ctx.save();ctx.translate(part.x,part.y);
        if(n<part.length)ctx.setLineDash([n,part.length+1]);
        ctx.strokeStyle='#faffefce';ctx.lineWidth=3.7;ctx.stroke(part.ink);
        ctx.translate(.84,1.15);ctx.strokeStyle='#fbffe7a4';ctx.lineWidth=3;
        if(n>=part.length)ctx.setLineDash([3,1.5,7,2]);
        ctx.stroke(part.ink);ctx.restore();
      }
      const p=new DOMPoint(tx,ty).matrixTransform(ctx.getTransform());
      ctx.restore();return p;
    }
    function rest(i){
      const s=slots[i];
      return !s?{x:.73*W,y:H+25}:{x:W*s.x+26,y:s.y*H+(mobile.matches?65:53)};
    }
    function paint(progress=0,returnFrom=.67){
      if(closed)return;
      ctx.clearRect(0,0,W,H);
      const img=Cleanup.boardArt;
      if(img.naturalWidth)ctx.drawImage(img,24,51,1488,622,0,0,W,H);
      else {ctx.fillStyle='#204a39';ctx.fillRect(0,0,W,H)}
      const writing=busy&&index<slots.length;
      let pen=rest(index);
      for(const [i,s] of slots.entries()){
        if(i<index){drawWord(s,i,1);continue}
        if(writing&&i===index){
          const end=drawWord(s,i,clamp((progress-.13)/(returnFrom-.13)));
          const u=progress<.13?ease(progress/.13):1-ease((progress-returnFrom)/(1-returnFrom));
          const idle=rest(progress<.13?i:i+1);
          pen={x:mix(idle.x,end.x,u),y:mix(idle.y,end.y,u)+42*u*(1-u)};
          continue;
        }
        const here=i===index+(writing?1:0),w=mobile.matches?41:49;
        ctx.save();ctx.translate(s.x*W,s.y*H+(mobile.matches?44:37));ctx.rotate(.038*Math.cos(i*2));
        ctx.strokeStyle=here?'#ffe486':'#fcffec93';ctx.lineWidth=here?5:2.8;
        ctx.beginPath();ctx.moveTo(-w,0);ctx.quadraticCurveTo(-5,1.9*Math.sin(i+3)-2,w,-1);ctx.stroke();
        if(here){
          ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-w+5,5);ctx.lineTo(w-2,1);
          ctx.moveTo(-w-12,-18);ctx.lineTo(-w-5,-11);ctx.moveTo(-w+3,-22);ctx.lineTo(-w+2,-13);ctx.stroke();
        }
        ctx.restore();
      }
      if(index>=slots.length)return;
      ctx.save();ctx.translate(pen.x,pen.y);
      ctx.rotate(Math.max(0,(pen.x/W-.5)*1.58)+.039*Math.sin(progress*Math.PI*6));
      ctx.scale(.82,.82);ctx.drawImage(hand,-22,-21);ctx.restore();
    }
    function fit(){
      W=cv.width=mobile.matches?1090:1440;H=cv.height=mobile.matches?805:602;
      ctx.lineCap=ctx.lineJoin='round';if(!busy)paint();
    }
    function sync(){
      d.dataset.slot=String(Math.min(index+1,slots.length));d.dataset.errors=String(errors);
      d.dataset.busy=String(busy);
      for(const b of buttons){
        b.setAttribute('aria-disabled',String(busy));
        b.classList.toggle('clue',errors>=(silent?3:4)&&b.dataset.chord===slots[index]?.name);
      }
      cv.setAttribute('aria-label','黑板上已填 '+index+' 格，共 '+slots.length+' 格');
    }
    function update(){
      sync();
      tip.textContent=index===slots.length?'写好啦':index===0?'点击和弦卡，填入黄线处':'第 '+(index+1)+' 格　/　共 '+slots.length+' 格';
    }
    function enter(button){
      if(busy||closed)return;
      const name=slots[index].name;
      if(button.dataset.chord!==name){
        errors++;sync();
        if(!still.matches)button.animate([{translate:'0'},{translate:'-5px'},{translate:'4px'},{translate:'-3px'},{translate:'0'}],{duration:260});
        if(errors===3&&!silent){
          // Some phones suspend Web Audio after idling on the board. Unlock
          // on the tap, and never play a stale hint after moving to a new slot.
          const at=index;
          const play=()=>{
            if(!closed&&!busy&&index===at)ClassAudio.hint(audio,name);
          };
          const visual=()=>{
            silent=true;
            if(!closed&&!busy&&index===at){sync();tip.textContent='试试标记的那一张'}
          };
          try{
            const ready=audio?.unlock?.();
            if(ready?.then)ready.then(play).catch(visual);else play();
          }catch{visual()}
        }
        tip.textContent=errors<3?'再试一次':errors===3&&!silent?'听一听，是哪个和弦？':'试试标记的那一张';
        return;
      }
      busy=true;errors=0;sync();
      // The longer reach at a line break needs time to travel back to the left.
      const next=slots[index+1],turn=next&&next.y>slots[index].y;
      const drawTime=320+46*name.length;
      const start=performance.now(),duration=still.matches?0:drawTime+(turn?395:180);
      function stroke(now){
        if(closed)return;
        const p=duration?clamp((now-start)/duration):1;
        if(p<1){paint(p,drawTime/duration);frame=requestAnimationFrame(stroke);return}
        index++;busy=index===slots.length;update();paint();
        if(busy)finish=setTimeout(()=>{
          if(closed)return;
          d.classList.add('leaving');d.inert=true;
          onDone();
          remove=setTimeout(close,still.matches?0:560);
        },still.matches?0:460);
      }
      stroke(start);
    }
    function close(){
      closed=true;cancelAnimationFrame(frame);clearTimeout(finish);clearTimeout(remove);
      mobile.removeEventListener('change',fit);d.close?.();d.remove();
      if(session===close)session=null;
    }
    tray.onclick=e=>{const b=e.target.closest('button');if(b)enter(b)};
    d.oncancel=e=>e.preventDefault();
    d.onkeydown=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||busy)return;
      const i=buttons.indexOf(document.activeElement);
      if(['ArrowRight','ArrowLeft'].includes(e.key)){
        e.preventDefault();buttons[(i+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length].focus();
      }else if(!e.repeat&&/^[1-7]$/.test(e.key)){
        e.preventDefault();enter(buttons[Number(e.key)-1]);
      }
    };
    mobile.addEventListener('change',fit);
    document.body.append(d);fit();update();d.showModal();
    if(!Cleanup.boardArt.complete)Cleanup.boardArt.addEventListener('load',()=>{if(!busy)paint()},{once:true});
    return close;
  }
  window.ChordGame={
    start(options){session?.();session=mount(options)},
    close(){session?.()}
  };
})();
