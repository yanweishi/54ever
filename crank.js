// Orthographic view of a bent wire music-box crank. The ends point at the
// viewer. The sleeve spins freely, so its light stays fixed on the page.
(() => {
  'use strict';
  const tau = 2*Math.PI, armLength = 108;
  let parts;

  function engrave(){
    const density = 3;
    const ink='#4e4140', pewter='#46566e', paper='#fffdf6', warm='#a66135';
    const metal=['#5c6171','#9eabba','#faf2da','#fffffb','#a2b5c9','#637089','#b9aea2','#fbf6e5','#7d90aa'];
    let ctx, seed=14611;
    function rand() {
      seed = (seed*1664525+1013904223)>>>0;
      return seed/4294967296;
    }
    const rough=()=>rand()*2-1;
    function layer(x,y,w,h,paint){
      const tile=document.createElement('canvas');
      tile.width=w*density;
      tile.height=h*density;
      ctx=tile.getContext('2d');
      ctx.scale(density,density); ctx.translate(-x,-y);
      ctx.lineCap='round'; ctx.lineJoin='round';
      paint();
      return to=>to.drawImage(tile,x,y,w,h);
    }
    function gradient(x,y,u,v,colors=metal){
      const g=ctx.createLinearGradient(x,y,u,v);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    }
    function oval(x,y,a,b=a,angle=0,from=0,to=tau){
      const p=new Path2D();
      p.ellipse(x,y,a,b,angle,from,to);
      return p;
    }
    function line(p,color,width=1,alpha=1){
      ctx.globalAlpha=alpha; ctx.strokeStyle=color;
      ctx.lineWidth=width; ctx.stroke(p); ctx.globalAlpha=1;
    }
    function fill(p,color){
      ctx.fillStyle=color;
      ctx.fill(p);
    }
    function outline(p,width=1){
      line(p,ink,width,.95);
      for(const color of [warm,pewter,ink]){
        ctx.save();
        ctx.translate(rough()*.85,rough()*.85);
        ctx.setLineDash([rand()*8+3,rand()*6+1]);
        ctx.lineDashOffset=rand()*12;
        line(p,color,.55,.8);
        ctx.restore();
      }
    }
    function sliver(d,color,width=1,alpha=1){
      line(new Path2D(d),color,width,alpha);
    }
    // Uneven pencil pressure. The overlapping blue and sepia strokes leave
    // paper speckles on darker surfaces and faint grooves on highlights.
    function hatch(p,x,y,w,h,n,angle=-.98){
      ctx.save(); ctx.clip(p);
      const palette=[ink,pewter,paper,paper,warm,'#405780',paper,paper];
      for(let i=0;i<n;i++){
        const a=angle+rough()*.21, size=1+rand()*8;
        const u=x+rand()*w,v=y+rand()*h;
        ctx.beginPath();
        ctx.moveTo(u,v);
        ctx.lineTo(u+Math.cos(a)*size,v+Math.sin(a)*size);
        ctx.globalAlpha=.10+rand()*.44;
        ctx.lineWidth=.22+rand()*.45;
        ctx.strokeStyle=palette[i%8];ctx.stroke();
      }
      ctx.restore();
    }
    function shadow(x,y,w,h,strength,angle=0){
      ctx.save();
      ctx.translate(x,y);ctx.rotate(angle);ctx.scale(w,h);
      const g=ctx.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba(63,51,47,'+strength+')');
      g.addColorStop(.65,'rgba(93,75,58,'+strength*.64+')');
      g.addColorStop(1,'rgba(139,98,65,0)');
      fill(oval(0,0,1),g);
      ctx.restore();
    }
    function glint(radius,from,to,width=1){
      line(oval(0,0,radius,radius,0,from,to),paper,width,.96);
    }
    // The little washer sits flush with the paper. No projecting backplate.
    const bearing=layer(-24,-24,48,48,()=>{
      shadow(.6,2,19,19,.18);
      const rim=oval(0,0,13);
      fill(rim,gradient(-10,-10,10,10));hatch(rim,-14,-12,28,28,150);
      outline(rim,.96);
      glint(11.9,2.86,4.92,1.3);
      glint(12,.2,1.64,.85);
      const bore=oval(0,0,7.5);
      fill(bore,gradient(-4,-6,4,6,['#302e35','#514f51','#798693','#ede2d0']));
      line(bore,ink,.9);
      glint(8.3,1.1,2.87,.88);
    });
    // The two rounded bends disappear into the shaft and sleeve in this view.
    // Keep a constant wire gauge and an uninterrupted highlight between them.
    const wire=layer(-9,-10,armLength+14,20,()=>{
      const rod=new Path2D(`M0 -5 H${armLength} V5 H0 A5 5 0 0 1 0 -5Z`);
      fill(rod,gradient(0,-5,0,5,['#807a74','#d0c7b8','#fffef9','#e7e9ea','#9eacba','#596277','#474958','#a49988','#f8f0dc']));
      hatch(rod,-7,-6,118,15,214,-.71);
      sliver('M-3.6 -.8Q-2.8 -3 1 -3L31 -2.8M36 -2.9L75 -3.1L95 -2.9',paper,1.3);
      sliver('M.4 2.4L24 2.1M27 2.3L80 2M81 2.2H94',ink,.68,.76);
      sliver('M-3.3 2.7Q-1.6 4.9 6 4.2L85 4.1',paper,.74,.92);
      outline(rod,.9);
    });
    // Short, smooth nickel sleeve. In front elevation only its circular lip,
    // hollow interior and the rounded end of the wire are visible.
    const sleeve=layer(-30,-30,60,60,()=>{
      shadow(1.5,3.2,25,25,.22);
      const edge=oval(0,0,17.6);
      fill(edge,gradient(-13,-12,13,12));
      hatch(edge,-18,-17,36,39,295,-1.14);
      outline(edge,1.12);
      glint(16.45,2.74,4.66,1.36);
      glint(16.6,.03,1.73,1.12);
      const inside=oval(0,0,13.1);
      fill(inside,gradient(-6,-11,6,11,['#373133','#262635','#383847','#555968','#a3a4a1']));
      hatch(inside,-14,-13,28,30,58,-.84);
      line(inside,ink,1.1);glint(13.9,3.56,5.92,.9);
      glint(12.25,.85,2.33,.68);
      const pin=oval(0,0,5.05);
      fill(pin,gradient(-4,-4,4,4,['#a49076',paper,'#bec6cb','#738095','#616069']));
      hatch(pin,-6,-6,12,13,28);
      line(pin,'#302f35',.84);glint(4.1,3.23,5.45,.98);
    });
    return {bearing,wire,sleeve};
  }

  window.drawCrank=function(ctx,angle=0){
    if(!parts)parts=engrave();
    ctx.save();
    ctx.translate(160,160);
    parts.bearing(ctx);
    ctx.save();
    ctx.rotate(angle);
    parts.wire(ctx);
    ctx.restore();
    ctx.translate(armLength*Math.cos(angle),armLength*Math.sin(angle));
    parts.sleeve(ctx);
    ctx.restore();
  };
})();
