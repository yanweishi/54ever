// +54ever · The print is a fixed exposure. Nothing reads back the scene
// after show(), even when the page is running from a local file.
(() => {
  'use strict';
  const DURATION=4000, HINT=3000, PAUSE=420;
  const cameraIcon=`
        <svg viewBox="0 0 52 44" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65" aria-hidden="true">
          <path d="M8 13l1-4 7-.3.5 5" fill="#c77153"/>
          <path d="M5 14Q5 12 10 12l8 .1 3-6 11-.6 3.9 6.2L45 12q3 .2 2.8 4L47 35q0 3-4 3l-35-.4q-4 0-4-3Z" fill="#f7f5ee"/>
          <path d="M5 18q18 .7 42-.2l-.3 15.7L5 34Z" fill="#a89f94"/>
          <path d="M6 24l5-5m-5 9 8-9M6 32l11-12M9 33l9-9m-5 9 5-5m17-4 5-5m-4 9 9-9m-9 13 10-9m-6 10 6-6m-2 6 2-2" stroke-width="1" opacity=".49"/>
          <path d="M16 25C16 12 36 12 36.8 24.7 37 38 15.6 39 16 25Z" fill="#ebe7de"/>
          <path d="M20 25C20 17 32.6 16.9 33 24.8 33 34 19.5 33 20 25Z" fill="#686779"/>
          <path d="M22 25q0-3 3-3" stroke="#fffcf3" stroke-width="1.9"/>
          <path d="M39 15h4M22 11l9-.4M9 39l22 .5M49 21l-.4 12" stroke-width="1.2"/>
        </svg>`;
  const markup=`
    <div class="instant-card" tabindex="0" autofocus role="group" aria-label="拖住相纸连续甩动四秒，或按住空格键四秒显影" aria-keyshortcuts="Space">
      <div class="instant-window">
        <canvas role="img" aria-label="快门按下时的毕业照"></canvas>
      </div>
    </div>
    <p class="instant-hint" role="status" hidden>甩一甩相纸显影</p>
    <div class="instant-actions" role="group" aria-label="相纸已显影" hidden>
      <button type="button" id="instant-retake" aria-label="再拍一张" title="再拍一张">
        ${cameraIcon}
      </button>
      <button type="button" id="instant-next" aria-label="返回场景" title="返回场景">
        <svg viewBox="0 0 48 34" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 14Q17 18 43 15M31 6Q37 11 45 15 39 19 31 26M10 16Q23 19 41 15"/>
          <path d="M33 6Q38 11 42 13M42 17L34 25" opacity=".7" stroke-width="1.2"/>
        </svg>
      </button>
    </div>`;
  let dispose=null;
  function close(){dispose?.()}
  function show(source,{onRetake,onNext}={}){
    close();
    const dialog=document.createElement('dialog');
    dialog.id='instant-print';
    dialog.setAttribute('aria-label','毕业照');
    dialog.innerHTML=markup;
    const card=dialog.querySelector('.instant-card');
    const hint=dialog.querySelector('.instant-hint');
    const buttons=dialog.querySelector('.instant-actions');
    const print=dialog.querySelector('canvas');
    print.width=source.width;print.height=source.height;
    print.getContext('2d').drawImage(source,0,0);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let pointer=null,keyboard=false,done=false,frame=0;
    let start=null,last=null,resetTimer,hintTimer;

    function cue(){
      clearTimeout(hintTimer);
      hintTimer=setTimeout(()=>{if(!done&&start===null)hint.hidden=false},HINT);
    }
    function release(){
      const id=pointer?.id;
      pointer=null;keyboard=false;
      cancelAnimationFrame(frame);
      if(id!=null&&card.hasPointerCapture(id))card.releasePointerCapture(id);
      card.classList.remove('moving');
      card.style.removeProperty('transform');
    }
    function stop(){
      if(done)return;
      release();
      clearTimeout(resetTimer);
      if(start!==null){clear();cue()}
    }
    function clear(){
      start=last=null;
      print.style.opacity='0';
      print.style.filter='';
    }
    function finish(){
      done=true;
      clearTimeout(resetTimer);clearTimeout(hintTimer);
      release();
      print.style.opacity='1';
      print.style.filter='none';
      card.removeAttribute('tabindex');
      card.removeAttribute('aria-keyshortcuts');
      card.setAttribute('aria-label','已显影的毕业照');
      dialog.classList.add('developed');
      buttons.hidden=false;
      if(card===document.activeElement)dialog.querySelector('#instant-next').focus({preventScroll:true});
    }
    // Count only a continuous run of movement. Reversals may have a short
    // pause, but resting on the paper cannot advance it across the finish.
    function develop(now){
      if(done)return;
      if(last!==null&&now-last>PAUSE)clear();
      if(start===null){
        start=now;hint.hidden=true;
        clearTimeout(hintTimer);
      }
      last=now;
      const t=(now-start)/DURATION;
      if(t>=1){finish();return}
      print.style.opacity=String(.84*t+.16*t*t);
      print.style.filter='saturate('+(.16+.84*t)+') contrast('+(.78+.22*t)+')';
      clearTimeout(resetTimer);
      resetTimer=setTimeout(()=>{clear();cue()},PAUSE);
    }
    function move(x,y){
      const limit=(n,span)=>span*Math.tanh(n/span);
      const dx=limit(x,innerWidth*.21),dy=limit(y,innerHeight*.17);
      const tilt=reduced.matches?0:limit(-dx*.08+dy*.03,10)-2;
      card.style.transform='translate3d('+dx+'px,'+dy+'px,0) rotate('+tilt+'deg)';
    }
    card.addEventListener('pointerdown',e=>{
      if(done||keyboard||pointer||e.button!==0)return;
      e.preventDefault();
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY};
      card.setPointerCapture(e.pointerId);
      card.classList.add('moving');
    });
    card.addEventListener('pointermove',e=>{
      if(e.pointerId!==pointer?.id)return;
      const {clientX:x,clientY:y}=e;
      if(Math.hypot(x-pointer.px,y-pointer.py)<2)return;
      pointer.px=x;pointer.py=y;
      move(x-pointer.x,y-pointer.y);
      develop(performance.now());
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture']){
      card.addEventListener(name,e=>{if(e.pointerId===pointer?.id)release()});
    }
    function sway(){
      const now=performance.now();
      if(!reduced.matches)move(11*Math.cos(now/116),42*Math.sin(now/77));
      develop(now);
      if(keyboard)frame=requestAnimationFrame(sway);
    }
    dialog.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(e.code!=='Space'||e.altKey||e.ctrlKey||e.metaKey)return;
      if(done&&!e.repeat)return;
      e.preventDefault();
      if(pointer||keyboard||e.repeat||done)return;
      keyboard=true;
      card.classList.add('moving');
      sway();
    });
    dialog.addEventListener('keyup',e=>{
      e.stopPropagation();
      if(e.code==='Space'&&keyboard){e.preventDefault();release()}
    });
    dialog.addEventListener('cancel',e=>e.preventDefault());
    function choose(callback){
      if(!done||!dialog.open)return;
      if(dialog.classList.contains('closing'))return;
      dialog.classList.add('closing');
      const dismiss=()=>{if(dialog.open){
        close();callback?.();
        // The scene pose may have changed while the print was visible.
        // Carry the white paper across the cut, including during a retake.
        if(!reduced.matches){
          const veil=document.createElement('div');veil.className='instant-return';
          document.body.append(veil);
          setTimeout(()=>veil.remove(),360);
        }
      }};
      if(reduced.matches)dismiss();
      else setTimeout(dismiss,210);
    }
    dialog.querySelector('#instant-next').onclick=()=>choose(onNext);
    dialog.querySelector('#instant-retake').onclick=()=>choose(onRetake);
    dispose=()=>{
      dispose=null;
      clearTimeout(hintTimer);clearTimeout(resetTimer);
      release();
      window.removeEventListener('blur',stop);
      document.removeEventListener('visibilitychange',stop);
      dialog.close();dialog.remove();
    };
    window.addEventListener('blur',stop);
    document.addEventListener('visibilitychange',stop);
    document.body.append(dialog);
    dialog.showModal();
    cue();
  }
  window.InstantPrint={show,close,cameraIcon,get active(){return !!dispose}};
})();
