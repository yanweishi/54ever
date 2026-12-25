// +54ever · Three jointed paper puppets. Sole line and crown landmarks
// calibrate the visible stature separately from the reach of a raised hand.
// A second hinge lets the forearm follow through on the screen-right swing.
(() => {
 'use strict';
 const friends=[
   {name:'三文鱼',x:905,cm:175,crown:78,axis:356,hip:657,
    shoulder:[278,290],elbow:[206,201,30],bias:.156,swing:.296,sway:.064,delay:0,
    feet:'M246 665H475V932H246Z',
    body:'M266 56H455L517 142V659L490 711H220V366L271 337L256 285L292 240L260 176Z',
    arm:'M54 32H184L242 179L298 254Q322 302 281 315Q268 318 243 299L164 278L54 164Z'},
   {name:'三三得九',x:1059,cm:160,crown:52,axis:820,hip:657,
    shoulder:[732,286],elbow:[643,185,30],bias:.153,swing:.302,sway:.071,delay:1.3,
    feet:'M717 669H928V933H717Z',
    body:'M704 33H962L998 430L958 710H681V361L731 339L711 284L744 242L710 202L687 142Z',
    arm:'M485 12H634L708 198L758 263Q770 306 742 313Q715 320 690 286L524 235L485 109Z'},
   {name:'roc',x:1213,cm:183,crown:16,axis:1320,hip:560,
    shoulder:[1213,253],elbow:[1132,154,31],bias:.19,swing:.312,sway:.066,delay:2.1,
    feet:'M1212 575H1430V933H1212Z',
    body:'M1198 1H1497V616H1170V332L1214 305L1196 246L1232 202L1196 147Z',
    arm:'M983 0H1114L1201 170L1235 214Q1260 256 1232 277Q1210 290 1182 262L996 199Z'}
 ];
 // A deliberately stepped cycle, like tabs on a mechanical music box.
 // Two short holds at either end emphasize the reversal. The torso follows
 // one notch later. Tempo affects the time between poses, not the angles.
 const poses=[0,.34,.69,.93,1,1,.84,.52,.17,-.16,-.51,-.83,-1,-1,-.88,-.68,-.46,-.25];
 const notch=i=>poses[((i%poses.length)+poses.length)%poses.length];
 // Interpolate within each mechanical step while preserving the two
 // identical peak keys. At a slow crank the hand never skips a notch.
 function step(t){
   const i=Math.floor(t),u=t-i;
   return notch(i)+(notch(i+1)-notch(i))*u;
 }
 const ground=[419,404],soles=930;
 const {hinge,piece,sleeve}=window.PaperJoints;
 class Cast{
   constructor(canvas,atlas){
     this.canvas=canvas;this.c=canvas.getContext('2d');
     this.ground=ground[1];this.spacing=1;
     this.friends=friends.map(p=>({...p,
        feet:piece(atlas,p.feet),body:piece(atlas,p.body),arm:sleeve(atlas,p)
     }));
     this.last='';
   }
   resize(ratio){
     const edge=Math.max(743,Math.min(1950,Math.round(this.canvas.clientHeight*(devicePixelRatio||1)*1.5)));
     this.canvas.width=this.canvas.height=edge;
     this.c.setTransform(edge/743,0,0,edge/743,0,0);
     this.c.imageSmoothingQuality='high';this.spacing=ratio;
     this.last='';
   }
   setScene(n){this.ground=ground[n];this.last=''}
   paint(beats){
     const c=this.c,t=3.2+beats*poses.length/2;
     const key=Math.round(t*24);
     if(key===this.last)return;
     this.last=key;
     c.clearRect(0,0,743,743);
     for (const f of this.friends){
       const scale=302*f.cm/183/(soles-f.crown);
       const phase=key/24-f.delay;
       c.save();
       c.translate(371.5+(f.x-1058.5)*this.spacing,this.ground);
       c.scale(scale,scale);c.translate(-f.axis,-soles);
       c.fillStyle='#28213866';
       c.beginPath();c.ellipse(f.axis,928,119,11,0,0,Math.PI*2);c.fill();
       c.fillStyle='#27263c80';
       for(const side of [-1,1]){
         c.beginPath();c.ellipse(f.axis+side*56,927,48,6,0,0,Math.PI*2);c.fill();
       }
       f.feet(c);
       hinge(c,f.axis,f.hip,f.sway*step(phase-1));
       c.save();
       const reach=step(phase);
       hinge(c,...f.shoulder,f.bias+f.swing*reach);
       f.arm(c,reach);
       c.restore();
       f.body(c);
       c.restore();
     }
   }
 }
 window.BridgeCast=Cast;
})();
