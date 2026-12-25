// Shared joints for the bridge and station. All pivots are in atlas pixels.
(() => {
 'use strict';
 function hinge(ctx,x,y,angle){
   ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y);
 }
 function piece(atlas,shape,cut,light){
   const path=new Path2D(shape);
   // Coordinates bound the piece inside the atlas. Use this sprite tile once
   // per joint, without reading any pixels back from the drawing surface.
   const values=shape.match(/\d+/g).map(Number);
   const tile=document.createElement('canvas');
   let left=values[0],right=left,top=values[1],bottom=top;
   for(const word of shape.match(/[MLHVQZ][^MLHVQZ]*/g)){
     const nums=(word.match(/\d+/g)||[]).map(Number);
     nums.forEach((n,i)=>{
       if(word[0]==='V'||i%2){top=Math.min(top,n);bottom=Math.max(bottom,n)}
       else {left=Math.min(left,n);right=Math.max(right,n)}
     });
   }
   const ctx=tile.getContext('2d');
   tile.width=right-left+4;tile.height=bottom-top+4;
   ctx.translate(2-left,2-top);ctx.clip(path);
   if(cut)cut(ctx);
   ctx.drawImage(atlas,0,0);
   if(light){
     ctx.globalCompositeOperation='source-atop';
     ctx.fillStyle=light;
     ctx.fillRect(left-2,top-2,tile.width,tile.height);
   }
   return c=>c.drawImage(tile,left-2,top-2);
 }
 function sleeve(atlas,p,elbowTravel=.5){
   const [x,y,r]=p.elbow,[sx,sy]=p.shoulder;
   const axis=Math.atan2(sy-y,sx-x);
   // Overlap the two cutouts by a round sleeve-width patch, so pivoting
   // keeps the outside of the elbow closed without stretching the artwork.
   const half=angle=>piece(atlas,p.arm,c=>{
     const span=c.canvas.width+c.canvas.height;
     c.save();c.translate(x,y);c.rotate(angle);
     c.beginPath();c.arc(0,0,r,Math.PI/2,Math.PI*1.5);
     c.lineTo(0,-span);c.lineTo(span,-span);c.lineTo(span,span);c.lineTo(0,span);
     c.closePath();c.restore();c.clip();
   });
   const straight=piece(atlas,p.arm),upper=half(axis),forearm=half(axis+Math.PI);
   return (c,reach)=>{
     if(reach<=0)return straight(c);
     upper(c);
     hinge(c,x,y,elbowTravel*reach);
     forearm(c);
   };
 }
 window.PaperJoints={hinge,piece,sleeve};
})();
