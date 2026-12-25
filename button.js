// +54ever · ticket gate. A vermilion pushbutton in a spun nickel collar.
// The artwork is cached in three layers. Only the cap moves on each tap.
(() => {
  'use strict';
  const TAU=2*Math.PI, travel=14;
  let parts;

  function drawParts(){
    let ctx, seed=5468;
    const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const jitter=()=>2*rnd()-1;
    const sepia='#403137', bone='#fff9e9', steel='#455473', wine='#67202b';
    const grey=[sepia,bone,steel,bone,'#fff','#9c735b'];
    const scarlet=['#ffbd84','#ff885a','#ac2023','#fff1c9','#9b1230','#ff5722'];
    const tile=(w,h,fn)=>{
      const canvas=document.createElement('canvas');
      canvas.width=w*3;canvas.height=h*3;
      ctx=canvas.getContext('2d');
      ctx.scale(3,3);ctx.translate(w/2,h/2);
      ctx.lineJoin=ctx.lineCap='round';
      fn();
      return (to,dy=0)=>to.drawImage(canvas,120-w/2,120-h/2+dy,w,h);
    };
    function grad(g,stops){
      stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
      return g;
    }
    const linear=(x,y,u,v,...c)=>grad(ctx.createLinearGradient(x,y,u,v),c);
    function stroke(p,color,width,alpha=1){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.globalAlpha=alpha;
      ctx.stroke(p);ctx.globalAlpha=1;
    }
    function fill(p,color){ctx.fillStyle=color;ctx.fill(p)}
    // A lightly wandering pencil edge with a little variation in pressure.
    function arc(a,b,y,lo=0,hi=TAU,noise=.4){
      const p=new Path2D(),n=Math.ceil(38*(hi-lo)),first=jitter()*noise;
      for(let i=0;i<=n;i++){
        const t=lo+(hi-lo)*i/n;
        const d=i&&i<n ? noise*(jitter()+.32*Math.sin(t*17)+.32*Math.cos(t*7)) : first;
        const x=Math.cos(t)*(a+d),v=y+Math.sin(t)*(b+d);
        if(i)p.lineTo(x,v);else p.moveTo(x,v);
      }
      if(hi-lo>=TAU)p.closePath();
      return p;
    }
    function sketch(p,color,weight=1.15){
      stroke(p,color,weight,.92);
      ctx.save();
      for(let i=0;i<3;i++){
        ctx.setLineDash([4+rnd()*11,3+rnd()*6]);
        ctx.translate(jitter(),jitter());
        stroke(p,i===1?'#a84820':color,.54,.72);
      }
      ctx.restore();
    }
    function band(w,h,top,bottom){
      const p=arc(w,h,bottom,0,Math.PI);
      p.lineTo(-w,top);p.ellipse(0,top,w,h,0,Math.PI,TAU);p.closePath();
      return p;
    }
    // Several short strokes to a pencil pass, plus an occasional long one.
    function hatch(shape,colors,count,angle,opacity,width=1){
      ctx.save();ctx.clip(shape);
      const pens=colors.map(()=>new Path2D());
      for(let i=0;i<count;i++){
        let x=jitter()*95,y=jitter()*92;
        const pen=pens[i%pens.length];
        const a=angle+jitter()*.17,len=3+rnd()*rnd()*18;
        const dx=Math.cos(a)*len,dy=Math.sin(a)*len;
        for(let j=0;j<3;j++){
          x+=.8+rnd()*.75; y+=jitter()*2;
          pen.moveTo(x,y);pen.quadraticCurveTo(x+dx*.5+jitter()*.55,y+dy*.5,x+dx+jitter()*2,y+dy+jitter()*2);
        }
      }
      pens.forEach((pen,i)=>stroke(pen,colors[i],width*(.34+rnd()*.61),opacity*(.5+rnd()*.5)));
      ctx.restore();
    }
    function gleam(w,h,y,a,b,t){
      stroke(arc(w,h,y,a,b,.55),bone,t,.93);
      stroke(arc(w-1.3,h-1.4,y,a+.03,b-.04,.55),'#fff5c4',.7,.8);
    }
    const base=tile(240,240,()=>{
      ctx.save();ctx.translate(4,14);ctx.scale(109,96);
      const haze=ctx.createRadialGradient(0,0,.68,0,0,1);
      haze.addColorStop(0,'#59434355');haze.addColorStop(.42,'#75564523');haze.addColorStop(1,'#946b5200');
      ctx.fillStyle=haze;ctx.fillRect(-1,-1,2,2);ctx.restore();
      const contact=arc(100,88,16);
      hatch(contact,grey,470,-.96,.18,.86);
      const wall=band(89,77,5,12);
      fill(wall,linear(-89,0,89,0,sepia,'#8593a5','#fbebcf','#fffefb','#8e9bad','#443c48','#9c8b84','#758298',bone,'#8b8e9d','#394154','#897465',sepia));
      hatch(wall,grey,668,-1.1,.44);
      sketch(wall,sepia,1.6);
      stroke(arc(88,76,11,.23,2.85),bone,.87,.89);
      const steelLip=arc(89.5,77,5);
      fill(steelLip,linear(-60,-65,65,72,steel,'#b3b7c2',bone,'#fff','#d3ccbf','#4b5469','#e2dace','#bcc8d5','#6e7387','#464356',bone,'#aab1c2'));
      hatch(steelLip,grey,1470,-.92,.52);
      hatch(steelLip,grey,320,.72,.35);
      sketch(steelLip,sepia,1.2);
      stroke(arc(85,73.2,5),steel,.72,.86);
      gleam(87.5,75.4,5,2.25,4.35,1.86);
      gleam(87.3,75.3,5,.18,1.55,1.44);
      gleam(84,72,5,4.08,5.98,1.27);
      gleam(82.7,70.8,5,.66,2.26,1);
      const well=arc(77,66.2,5);
      fill(well,linear(0,-62,0,73,'#292330','#68413b','#a44e3a','#4d3435','#392738'));
      sketch(well,sepia);
      stroke(arc(78.7,68.2,5),bone,.96,.92);
    });
    const stem=tile(160,164,()=>{
      const shape=band(72.5,62,-10,5);
      fill(shape,linear(-72,0,72,0,'#66192a','#e04721','#ff6d38','#ba2520','#9b1724','#811827','#611833','#b32822','#a52720',wine));
      hatch(shape,scarlet,1250,-1.13,.45);
      sketch(shape,wine,1.5);
      stroke(arc(71,61,4,.32,2.9),'#ff8758',.98,.88);
    });

    const cap=tile(166,154,()=>{
      const face=arc(72.4,62,0);
      fill(face,grad(ctx.createRadialGradient(-29,-36,0,-13,-25,91),
        ['#ff875c','#ff6236','#fb4a25','#ed3121','#df251b','#c2191e','#8e1421']));
      hatch(face,scarlet,2200,-.92,.36,1.16);
      hatch(face,scarlet,735,.73,.22,1);
      hatch(face,[bone,'#ffd186','#781c23'],190,-.98,.35,.83);
      sketch(face,wine,1.44);
      stroke(arc(70.3,60,0,.25,2.87),'#ff8545',1.05,.81);
      stroke(arc(70.1,59.9,0,2.89,5.4),'#ffc179',1.73,.76);
      stroke(arc(68,58,0,3.21,5.14),'#ffb065',1.05,.75);
      // A broken streak of white pencil catches the upper-left roundover.
      for(let i=0;i<15;i++){
        const d=jitter()*2.65;
        stroke(arc(63+d,52+d,0,3.54+jitter()*.12,4.28+jitter()*.17,.62),bone,.6+rnd()*.88,.32+rnd()*.33);
      }
      gleam(63,52.5,0,3.56,4.26,1.9);
      gleam(62.8,52.1,0,4.44,4.68,1.44);
      gleam(63.1,51.3,0,3.25,3.42,1.67);
      stroke(arc(68.5,58.1,0,.62,1.84),'#ff7658',.75,.79);
    });
    return {base,cap,stem};
  }

  window.drawRedButton=function(ctx,press=0){
    if(!parts)parts=drawParts();
    const depth=Math.min(1,Math.max(0,press));
    parts.base(ctx);
    const y=4-travel*(1-depth);
    ctx.save();
    // Expose only the part of the red sidewall below the cap's equator.
    const visible=new Path2D();
    visible.rect(40,120+y,160,80-y);
    ctx.clip(visible);
    parts.stem(ctx);
    ctx.restore();
    parts.cap(ctx,y);
  };
})();
