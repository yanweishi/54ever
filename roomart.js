// 一教。坐姿的关节坐标在乐手原画上，走位和镜头使用 2172 × 724 的教室坐标。
(() => {
 'use strict';
 const {piece,hinge}=PaperJoints;
 const pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>clamp(x)**2*(3-2*clamp(x)),lerp=(a,b,k)=>a+(b-a)*k;
 const W=2172,H=724,X=[1000,1280,1485,1690,2050],{heights:height,strides}=ClassCast;
 const dark='#252637',paper='#fffefa',ink='#654f47';
 const load=src=>{const img=new Image();img.src=src;return img.decode().then(()=>img)};
 function layer(w,h,paint){
   const a=document.createElement('canvas');a.width=w;a.height=h;const c=a.getContext('2d');
   c.lineCap=c.lineJoin='round';paint(c);return a;
 }
 // Suppress the nearly transparent wash between the pencil figures before
 // the sheet is divided into moving joints. Self-compositing builds a soft
 // alpha mask without reading pixels from file:// images.
 function pencilLayer(sheet){
   const {width:w,height:h}=sheet;
   const coverage=layer(w,h,c=>{
     c.drawImage(sheet,0,0);
     for(let i=0;i<3;i++)c.drawImage(c.canvas,0,0);
   });
   return layer(w,h,c=>{
     c.drawImage(sheet,0,0);c.globalCompositeOperation='destination-in';
     c.drawImage(coverage,0,0);c.drawImage(coverage,0,0);
   });
 }
 function shape(c,d,fill,line,width=1.5){
   const p=new Path2D(d);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
 }
 function sketch(c,d,fill){
   shape(c,d,fill,'#806b61a9',2);
   c.save();c.translate(-.88,1.38);shape(c,d,null,'#50363154',.84);c.restore();
 }
 function desk(c,x,front=false){
   c.save();c.translate(x,515);
   if(!front){
     sketch(c,'M17 8L14 157L21 158L25 9L181 10L182 156L189 154L190 7Z','#ece4dd');
     sketch(c,'M7 6L8 24L193 23L192 7Z','#eee4d944');
   }else{
     for(const dx of [9,182]){
       c.save();c.translate(dx,0);
       sketch(c,'M0 8Q1 97 -1 165L7 166L9 7Z','#fffaf2');
       shape(c,'M3 11L3 104M4 118L4 165',null,'#ad928363',1);c.restore();
     }
     sketch(c,'M0 1Q103 -2 200 0L199 10L1 11Z','#fffdf9');
     shape(c,'M2 8L185 7',null,'#b2938060');
     for(let j=0;j<53;j++)shape(c,'M'+(3+j*3.58)+' 9l6 -7',null,'#87625430',.97);
   }c.restore();
 }
 function chair(c,x){
   c.save();c.translate(x,584);
   sketch(c,'M-37 7L-43 97L-37 97L-29 9L21 11L35 97L39 95L30 4Z','#fff8ee');
   sketch(c,'M-47 7L-53 97L-47 97L-39 6M32 5L44 97L49 96L39 4L57 -89L48 -91L31 2Z','#fffaf4');
   sketch(c,'M30 -29L45 -91Q49 -95 58 -90L45 -21Z','#fdfaf3');
   sketch(c,'M-53 2Q-46 -1 34 1L40 7Q-5 13 -52 10Z',paper);
   shape(c,'M-47 8L10 5M41 -62L48 -86M48 -66L41 -36',null,'#92674b91',1.3);
   c.restore();
 }
 function caseByDoor(c,x,tilt,opened){
   c.save();c.translate(x,678);c.rotate(tilt);
   shape(c,'M-12 -3L12 -2Q42 -5 33 -44Q21 -68 24 -77Q27 -99 13 -113L10 -205Q0 -214 -12 -205L-14 -115Q-32 -102 -24 -77Q-21 -62 -34 -45Q-46 -10 -12 -3Z',opened?'#6c6464':'#383946','#3e3540',2.2);
   shape(c,'M-7 -5L13 -6Q39 -12 26 -44Q15 -69 19 -78Q22 -98 8 -110L6 -199L-7 -200L-9 -111Q-28 -99 -19 -76Q-17 -62 -30 -39Q-38 -11 -7 -5Z',opened?'#c09f86':'#575058','#b8a9a0',1.2);
   shape(c,'M-24 -81Q-39 -87 -39 -66Q-37 -51 -26 -57M-10 -121L3 -121M-16 -47Q-11 -50 16 -47L19 -19Q1 -14 -16 -18Z',null,'#594744',2.5);
   for(let i=0;i<34;i++)shape(c,'M-5 '+(-192+i*5)+'l9 -9',null,'#ffddd029',1);
   c.restore();
 }
 function passage(c){
   let g=c.createLinearGradient(0,249,0,677);
   g.addColorStop(0,'#fff6cf');g.addColorStop(.62,'#efbd75');g.addColorStop(.9,'#aa7545');g.addColorStop(1,'#ffe49e');
   c.fillStyle=g;c.fillRect(663,236,194,443);
   for(let i=0;i<10;i++){
     const x=665+i*21;
     c.fillStyle='#8e562b59';c.fillRect(x,236,1.3,408);
     c.fillStyle='#ffecaeaa';c.fillRect(x+1.8,236,1.5,408);
     for(let j=0;j<3;j++){
       c.beginPath();c.moveTo(x+j*5,245);c.bezierCurveTo(x-7+j*5,484,x+9+j*5,420,x+j*5,645);
       c.strokeStyle='#a5612c25';c.lineWidth=.9;c.stroke();
     }
   }
   c.fillStyle='#955d3891';c.fillRect(665,633,190,12);
   c.fillStyle='#ffedc187';c.fillRect(666,645,192,31);
   shape(c,'M666 678V238H854V678',null,'#60402d',11);
 }
 // The visitor stands in the corridor, behind the swinging door and the
 // two cases. Keep the pencil hatch fixed to each part while she nods.
 let visitor;
 function corridorVisitor(c,t){
   const outline='#543b36',face='#ffdbbe';
   const mark=(g,d,fill,line=outline,w=1.1)=>shape(g,d,fill,line,w);
   const seam=(g,d,ink='#edbb89',w=.95)=>shape(g,d,null,ink,w);
   function cutout(x,y,w,h,draw){
     const sheet=layer(w*3,h*3,g=>{
       g.scale(3,3);g.translate(-x,-y);draw(g);
       // Alternate short, broken hatches and longer graphite strokes. Each
       // pass stays on the same cloth as the joints turn.
       g.globalCompositeOperation='source-atop';
       let seed=17;
       const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
       for(let pass=0;pass<12;pass++){
         g.globalAlpha=[.22,.27,.16,.19][pass%4];
         g.strokeStyle=['#daa271','#ffe5ba','#904223','#281729'][pass%4];
         g.lineWidth=.28+rand()*.73;
         g.beginPath();
         for(let i=0;i<w*h/42;i++){
           const px=x+w*rand(),py=y+h*rand(),short=pass>=4;
           const skin=(px>64&&px<130&&py>67&&py<138)||(px>137&&py<164)||(px<58&&py>248&&py<282);
           if(skin)continue;
           const k=short?.48:1;
           g.moveTo(px,py);g.lineTo(px+(pass%3===2?1:-1)*(1+rand()*5)*k,py+(2+rand()*10)*k);
         }
         g.stroke();
       }
     });
     return ctx=>ctx.drawImage(sheet,x,y,w,h);
   }
   if(!visitor){
     const body=cutout(21,89,134,340,g=>{
       // Her shoulders, elbows and hips use the same standing proportions
       // as the students. The coat hangs just below the trouser waistband.
       mark(g,'M52 393L51 418Q53 423 58 423L93 423Q99 415 90 411L79 405L77 393ZM92 393L93 416Q99 421 133 420Q140 414 131 409L118 403L115 392Z','#493b3c');
       seam(g,'M51 418Q67 420 94 418M94 416L135 415M81 407l-5 5M85 409l-4 5M120 406l-4 4M125 408l-4 5','#cfa987',1.35);
       mark(g,'M49 233Q46 264 52 314L49 385L51 389L49 400Q62 404 79 402L81 388L79 383L84 307L86 268L89 327L90 388L93 391L90 397Q102 402 120 397L118 389L121 385L119 308L121 242Z','#433f54');
       seam(g,'M54 265L55 319L53 383M115 265L118 318L116 382M80 322L72 333M90 322L98 324M54 392L76 387M97 389L114 386','#ab8e78');
       seam(g,'M82 268L79 309L64 316M88 310L96 318L105 317M74 386L54 384M96 382L118 384M59 395L73 392M97 395L115 391','#252135');
       mark(g,'M106 139Q126 140 129 158Q132 170 137 181L142 185L144 204Q137 221 121 212L105 180Z','#405b63');
       seam(g,'M119 170L132 168M123 185L135 188','#d4bda1');
       mark(g,'M47 252Q48 236 49 207C50 178 35 155 53 142Q66 136 77 130L103 131L119 143Q123 162 121 180L119 201Q125 211 121 223L124 251Q95 257 47 252Z','#4d7173');
       mark(g,'M47 249Q69 252 124 248L123 256Q90 261 47 257Z','#455f65');
       seam(g,'M53 171Q88 174 121 169M46 198Q79 201 119 196M47 225Q86 229 121 221M94 152Q98 211 96 254M61 212L71 237M114 214L109 235','#30454f',1.6);
       seam(g,'M54 173Q92 176 120 172M51 201Q85 203 119 199M51 227Q91 231 121 223M96 156L99 256M63 211L73 237M116 212L111 234M51 254L121 251','#d5c5a7');
       mark(g,'M36 246Q35 255 37 263L41 271Q46 276 49 272L51 263Q57 273 55 260L51 249Z',face,'#94563c');
       seam(g,'M46 273L42 262M42 271L39 262M49 271L46 262M50 263L49 258','#b86f58',.85);
       mark(g,'M50 143C35 147 35 172 32 190L34 195L31 199L30 239L33 244L32 249Q40 255 56 252L56 246L58 243L60 192Q71 159 59 148','#577e7b');
       seam(g,'M36 170Q47 175 62 174M33 194Q45 196 60 194M32 219Q46 223 58 220M32 242Q45 247 56 244M34 190L44 193M41 201L55 198','#2b4452',1.3);
       seam(g,'M49 146Q39 151 38 164M36 172Q47 176 61 176M34 196Q43 198 57 196M33 221Q45 225 56 222M33 244Q45 249 55 246');
       mark(g,'M65 146Q60 167 67 191L84 188L81 147','#c87245');
       seam(g,'M66 176L83 173M67 180L83 177M68 191L68 198M73 190L74 196M78 190L79 197M82 189L84 195');
       mark(g,'M75 98L72 137Q84 149 99 138L98 105Z','#e4a582');
       mark(g,'M58 133Q51 122 67 120Q84 135 104 127Q116 130 115 145L92 160Q62 154 58 133Z','#df8951');
       seam(g,'M59 129Q69 141 95 143L109 137M58 134Q75 149 89 149M79 128L96 137M77 152L93 156M93 156L110 145','#ffdea5',1.7);
       seam(g,'M64 135Q76 142 87 142M73 147Q84 151 97 151L106 144','#9e4325');
     });
     const head=cutout(21,31,118,111,g=>{
       mark(g,'M59 110C35 121 29 89 47 86C59 82 70 96 59 110Z','#534044');
       mark(g,'M65 86C68 50 115 52 116 82Q116 92 120 94L116 98Q115 114 101 123C92 128 76 116 71 110Q61 104 65 86Z',face,'#985f45');
       mark(g,'M72 112Q50 109 50 86C48 64 64 53 79 52Q112 46 120 80Q111 78 101 65C96 78 79 76 75 95L72 93Q68 100 72 112Z','#493940');
       seam(g,'M48 109Q33 103 46 90M47 107Q39 98 49 90M52 88Q52 66 74 56M60 87Q55 62 93 53M65 88Q84 80 92 65M67 91Q99 72 99 62M105 64Q110 74 120 77M53 98Q53 106 71 110','#b59178',1.35);
       seam(g,'M57 87Q55 69 73 61M52 102Q45 98 50 92M55 99Q60 111 68 107M70 86Q90 74 94 68M99 59Q104 68 113 74','#d9b896',.8);
       seam(g,'M45 88Q47 61 68 54M54 103Q47 116 56 125M77 54Q90 45 101 51M106 57Q121 62 123 82M69 85Q63 97 74 109M99 64Q101 76 115 79M46 84Q26 86 37 106Q43 114 47 112','#69575a',.7);
       mark(g,'M74 93C65 85 60 98 71 103L74 102',face,'#9d6046');
       seam(g,'M67 94Q70 90 71 99M88 85Q92 82 96 84M106 83Q111 80 114 82','#8a533e',1);
       for(const [x,y] of [[93,91],[111,89]]){
         g.beginPath();g.ellipse(x,y,1.55,2.55,.04,0,2*pi);g.fillStyle='#3b292a';g.fill();
       }
       for(let i=0;i<27;i++)seam(g,'M'+(77+i*.52)+' '+(102+sin(i*3.53)*2.6)+'l4 -5','#e4755645',.79);
       seam(g,'M86 94l-2 1M111 94l2 1M104 94l2 2 -2 1M99 106Q103 110 109 105','#ac5d46',.9);
     });
     const hand=cutout(106,94,78,136,g=>{
       mark(g,'M135 152L139 144Q129 129 133 128L140 134Q143 111 147 115L146 129Q153 108 156 114L151 130Q162 112 162 119L156 132Q165 122 165 129Q161 143 151 150L147 159Z',face,'#91543d');
       seam(g,'M139 134Q145 137 143 143M148 135L146 129M153 133L151 130','#bf6c4c',.8);
       mark(g,'M119 201L124 184Q124 175 128 167L132 145Q144 144 156 155L149 177L150 181L144 207Q143 219 129 216Q117 215 119 201Z','#4a6e72');
       seam(g,'M131 151Q143 151 155 161M127 167Q140 169 150 176M124 185Q135 186 146 192M123 195L131 195M138 176L148 179','#2c4853',1.25);
       seam(g,'M130 153Q144 153 154 163M127 169Q139 171 149 178M124 187Q135 188 145 194M123 196L131 197','#d8c89e');
     });
     visitor={body,head,hand};
   }
   const arrive=ease((t-58.56)/.69), speak=ease((t-59.2)/.21)*(1-ease((t-60)/.32));
   const nod=speak*sin(2*pi*(t-59.25))-.46*sin(pi*clamp((t-60.58)/.84));
   // Share the 160 cm standing model, one step back on the corridor floor.
   const k=.92*height[3]/371;
   c.save();c.translate(747-8*(1-arrive),657);c.scale(k,k);c.translate(-86,-423);
   ground(c,87,423,47);
   visitor.body(c);
   c.save();hinge(c,87,122,.085*(1-arrive)+.068*nod);
   visitor.head(c);
   if(speak>.04){
     c.beginPath();c.ellipse(104,107,3.5,speak*(1.7+1.1*sin(6*pi*(t-59.29))),-.07,0,pi*2);
     c.fillStyle='#9a4c40';c.fill();
   }
   c.restore();
   hinge(c,132,204,-.38*(1-arrive)-.14*speak+.1*nod-.34*ease((t-60.52)/.71));
   visitor.hand(c);c.restore();
 }
 function exitDoor(c,plate,k,night,time){
   const open=ease(k);
   if(open<=0&&!night)return;
   c.save();c.beginPath();c.rect(661,234,198,446);c.clip();
   if(open>0){
     c.save();c.beginPath();c.rect(661,234,9+185*open,446);c.clip();passage(c);
     if(!night&&time>=58.35)corridorVisitor(c,time);
     c.restore();
   }
   c.translate(855,0);c.scale(1-open,1);
   if(open<1){
     if(night){c.fillStyle='#15162a';c.fillRect(-185,234,185,446)}
     c.globalAlpha=night?.078:1;
     c.drawImage(plate,670,234,185,446,-185,234,185,446);
   }
   c.restore();
   if(open>0){
     c.save();c.globalAlpha=ease(open/.56);const light=c.createLinearGradient(0,675,0,733);
     light.addColorStop(0,night?'#ffe6a8b5':'#ffdfa22c');light.addColorStop(1,'#febb5500');
     shape(c,'M668 675H'+(671+178*open)+'L'+(785+465*open)+' 740H530Z',light);c.restore();
   }
 }
 function ground(c,x,y,w){
   c.beginPath();c.ellipse(x,y,w,4.5,0,0,2*pi);c.fillStyle='#42293f24';c.fill();
 }
 // A separate neck piece keeps the glasses, hair and hand-drawn eyes together.
 const seats=[
  {x:896,y:262,k:.452,box:[0,460],neck:[187,229],line:'L160 209L201 228L217 260L335 267L433 222',hand:'M24 342L68 333L156 353L205 364L224 389L203 408L152 387L111 388L38 375Z',pin:[55,356]},
  {x:961,y:326,k:.454,pins:[[416,515],[516,584],[702,680]],box:[461,836],neck:[702,245],line:'L661 268L684 230L696 246L714 235L745 219L782 235',hand:'M570 350L606 348L664 376L703 385L752 382L757 418L660 411L615 392L585 382Z',pin:[748,398]},
  {x:986,y:335,k:.470,pins:[[530,584],[704,680]],box:[844,1350],neck:[1140,254],line:'L1100 250L1128 230L1138 249L1162 245L1163 218L1300 245',hand:'M937 302L973 305L998 335L1048 369L1041 391L1018 396L974 360L943 342Z',pin:[955,318]},
  {x:1190,y:253,k:.38,box:[1090,1510],neck:[1297,533],line:'L1194 529L1262 537L1330 540L1394 531',harp:true},
  {x:999,y:313,k:.496,pins:[[408,515],[704,680]],box:[1673,2172],neck:[1926,144],line:'L1816 216L1880 226L1899 166L1924 171L1928 127L1904 91L2007 97L2146 73',hand:'M1858 368L1877 345L1917 340L1974 290L2020 307L1965 371L1920 373L1886 383L1857 378Z',pin:[1992,301]}
 ];
 // Match faces first. Pin the remaining trouser and skirt lengths to the
 // desk, seat and floor, so changing the pose never scales a head or instrument.
 function anchored(part,{y,k,pins,box:[l,r]}){
   if(!pins)return part;
   const end=pins[pins.length-1];
   const bands=[[0,0],...pins.map(([src,dest])=>[src,Math.round((dest-y)/k)]),
     [end[0]+18,Math.round((end[1]-y)/k)+18]];
   const tile=layer(r-l,bands[bands.length-1][1],c=>{
     for(let i=1;i<bands.length;i++){
       const [a,top]=bands[i-1],[b,base]=bands[i];
       c.save();c.beginPath();c.rect(0,top,r-l,base-top);c.clip();
       c.translate(-l,top);c.scale(1,(base-top)/(b-a));c.translate(0,-a);
       part(c);c.restore();
     }
   });
   return c=>c.drawImage(tile,l,0);
 }
 // 三三得九 keeps the same pencil-dot eyes while playing, speaking and
 // listening. Both hands and the instrument travel together above the knees.
 function harmonica(atlas,f){
   const head=ClassCast.hoodieHead(atlas);
   const hands=piece(atlas,'M1148 374L1186 356L1213 359L1266 360L1284 360L1298 374L1295 414L1305 430L1316 460Q1306 490 1272 488L1259 437L1265 430L1251 390L1212 388L1207 427L1217 440L1221 478Q1183 491 1162 463L1159 444L1175 421Z');
   const torso=piece(atlas,'M1300 389L1373 380L1446 395V641L1404 666L1355 588L1292 545L1192 537Q1155 525 1166 460L1218 446L1263 435L1306 445L1300 425Z');
   const lap=piece(atlas,'M1104 536L1167 537Q1195 525 1225 538Q1265 516 1309 540L1413 617L1462 666V910H1104Z');
   // Inset of the same gray jersey for the patch normally hidden by the harp.
   const backing=layer(146,150,c=>{
     c.fillStyle='#c5b7ab';c.fillRect(0,0,146,150);
     for(let y=0;y<150;y+=29)for(let x=0;x<146;x+=36)c.drawImage(atlas,1340,437,36,29,x,y,36,29);
     shape(c,'M12 17Q49 46 89 24L130 15Q91 40 61 72Z','#9c8d85','#78665f',1.8);
     for(const x of [47,103]){
       shape(c,'M'+x+' 51l1 69',null,'#796355',6);
       shape(c,'M'+x+' 51l1 69',null,'#ffeeda',4);
     }
   });
   return (c,nod,reach,sing,m={})=>{
     const down=m.lower??1,turn=m.shift||0,v=m.voice||0;
     c.save();c.translate(f.x,f.y);c.scale(f.k,f.k);
     c.save();hinge(c,1308,541,.24*nod+turn*.079);
     torso(c);
     c.save();c.clip(new Path2D('M1170 464Q1173 418 1198 388L1304 346L1357 378L1314 455L1282 484L1221 483L1215 462Z'));
     c.drawImage(backing,1196,348,165,149);c.restore();
     c.save();hinge(c,1297,364,.72*nod+turn*.19);

     head(c);
     c.translate(1248,356);
     if(v>.02){c.scale(1,.21+v);shape(c,'M-9 -1Q0 3 10 -3Q0 13 -9 -1Z','#863f35','#714132',1.5)}
     c.restore();
     c.save();c.translate(-9*down-3*turn,43*down-38*nod-6*turn);
     hinge(c,1251,387,-.085*down+turn*.085+.43*nod);
     hands(c);c.restore();
     c.restore();lap(c);c.restore();
   };
 }
 // A moving wrist must uncover wood and strings, not the previous wrist.
 // Paint only in the occluded region and retain the original soundboard.
 function stringHand(atlas,id){
   const first=id===0;
   const cut=first?'M158 361L194 359L219 369L225 380L224 396L201 410L180 403L156 386Z':
    'M970 353L990 334L1016 346L1045 353L1055 371L1048 388L1022 398L998 383Z';
   const limb=first?
    'M25 341Q34 320 65 328L130 346L159 355L161 362Q172 365 192 361L207 366L201 371Q221 377 223 388L216 399L202 401L199 408L186 404L158 385L153 391L129 391L55 379Q18 369 25 341Z':
    'M936 316L948 302L973 308L994 336L1009 348L1019 349Q1041 351 1046 368L1037 368L1050 378L1045 385L1035 389L1021 396L1003 386L991 366L977 359L968 366L938 345Z';
   const arm=piece(atlas,limb),pin=first?[60,354]:[958,324];
   const repair=c=>{
     c.save();c.clip(new Path2D(cut));
     const x=first?219:1052,y=first?374:377;
     c.translate(x,y);c.rotate(first?-.38:-.187);
     c.fillStyle='#f8bd72';c.fillRect(-96,-60,160,120);
     for(let a=0;a<46;a++)shape(c,'M'+(-98+a*3)+' 50l32 -92',null,a%3?'#fff1c57d':'#a56b4166',1.2);
     c.fillStyle='#412a24';c.lineWidth=4;c.strokeStyle='#cca063';c.beginPath();c.arc(0,0,first?25:24,0,2*pi);c.fill();c.stroke();
     for(let k=-9;k<=9;k+=3.5)shape(c,'M-64 '+k+'h96',null,'#ffe4bb99',1.45);
     c.restore();
   };
   return (c,angle)=>{
     if(Math.abs(angle)<.001)return;
     repair(c);c.save();hinge(c,...pin,angle);arm(c);c.restore();
   };
 }
 function keysHand(atlas){
   const fingers=piece(atlas,'M1861 375L1866 355L1885 345L1913 344L1940 314L1964 329L1970 367L1950 372L1919 372L1910 384L1904 380L1894 387L1888 383L1893 365L1882 369L1877 382L1872 379L1874 371L1864 379Z');
   // The top octave is restored under both hands before depressing a key.
   const strip=piece(atlas,'M1824 376H1858V394H1824Z');
   return (c,reach)=>{
     if(Math.abs(reach)<.001)return;
     c.save();
     c.beginPath();c.rect(1860,356,66,36);c.clip();
     c.fillStyle='white';c.fillRect(1860,356,66,36);
     c.save();c.translate(36,0);strip(c);c.translate(33,0);strip(c);c.restore();
     c.restore();c.save();
     c.translate(0,-2.5*Math.abs(reach/.04));hinge(c,1950,344,reach*.65);fingers(c);c.restore();
   };
 }
 function joints(atlas,f){
   if(f.harp)return harmonica(atlas,f);
   const [l,r]=f.box,[a,b]=f.neck;
   const id=seats.indexOf(f);
   const hp='M'+l+' 0V'+b+f.line+'L'+r+' '+(id===4?71:b)+'V0Z';
   const bounds='M'+l+' 0H'+r+'V'+atlas.height+'H'+l+'Z';
   // Keep a short overlap under the articulated collar.
   const under=new Path2D(bounds);
   under.addPath(new Path2D(hp),new DOMMatrix().translate(0,-6));
   const body=anchored(piece(atlas,bounds,c=>c.clip(under,'evenodd')),f);
   const head=piece(atlas,hp),hand=id===1&&piece(atlas,f.hand);
   const shoulders=id===4?piece(atlas,'M1840 41H2171V252L2090 246L2010 217L1900 253L1840 206Z',c=>c.clip(under,'evenodd')):null;
   const moving=id===0||id===2?stringHand(atlas,id):id===4?keysHand(atlas):null;
   const lip=[[246,229,.54],[651,229,-.48],[1091,222,-.34],null,[1866,177,-.76]][id];
   return (c,nod,reach,sing,m={})=>{
     c.save();c.translate(f.x,f.y);c.scale(f.k,f.k);
     c.save();
     if(shoulders){
       c.save();c.beginPath();c.rect(1660,206,514,540);c.clip();body(c);c.restore();
       hinge(c,2012,215,-(m.bow||0)*1.37);shoulders(c);
     }else body(c);
     hinge(c,a,b,nod);head(c);
     const v=m.voice||sing||0;
     if(lip&&v>0){
       c.save();c.translate(lip[0],lip[1]);c.rotate(lip[2]);
       c.globalAlpha*=ease(v*7);c.scale(.75+(m.smile||0)*.3,.25+v);
       shape(c,'M-7 -2Q-1 1 7 -3Q6 5 0 5Q-6 5 -7 -2Z','#873f36','#653d35',1.2);
       shape(c,'M-4 3Q0 1 4 3Q-1 6 -4 3Z','#e78d75');c.restore();
     }
     c.restore();
     if(moving)moving(c,reach);
     else if(hand&&reach){hinge(c,...f.pin,reach*.43);hand(c)}
     c.restore();
   };
 }
 function carryHarp(c){
   shape(c,'M-54 -11L51 -11L50 8L-54 9Z','#c8c5bf','#534c48',2.7);
   shape(c,'M-51 -6H48M-50 6H46',null,'white',2.3);
   shape(c,'M-58 -3H-53V3H-58Z','#59565d');
   for(let j=0;j<12;j++)shape(c,'M'+(-48+8*j)+' -1h4v4h-4Z','#433e3e');
   for(let j=0;j<4;j++)shape(c,'M'+(-21+10*j)+' -9q1 14 5 13q5 2 5 -14','#ffdcbe','#975741',1.8);
 }
 // Set feet down before stepping away from a desk. In the footage the
 // harmonica player hears the interruption first, then the others follow.
 function stepsToDoor(t){
   // Integrate velocity for both the footsteps and the speech balloon.
   const d=clamp((t-60.65)/3.79),b=.114;
   return 973*(d<b?d*d/(2*b):d>1-b?1-b-(1-d)**2/(2*b):d-b*.5)/(1-b);
 }
 function releasePlayer(c,room,id,t,part,seated){
   if(id===3){
     const up=ease((t-57.52)/.92),from=ease((t-57.74)/.118);
     const travel=stepsToDoor(t);
     const x=1700-18*up-travel,y=680+12*ease((t-60.55)/.61);
     const stand=g=>drawWalker(g,3,x,y,{mode:'walk',step:travel/strides[3],dir:-1,
       seat:1-up,lean:.12*(1-up)+.112*sin(up*pi)+.052*part.voice+.04*sin(4*t)*ease((t-64.46)/.5),
       bend:.028*(1-up)+.05*sin(up*pi),pace:ease((t-60.65)/.43)*(1-ease((t-64.01)/.43)),
       prop:{harmonica:carryHarp}});
     dissolve(c,x,from,g=>{
       const v=ease((t-57.55)/.31);
       g.save();g.translate(1690,516);g.rotate(-v*.115);g.translate(-1690-v*3,-516+v*11);
       seated(g);g.restore();
     },stand);
   }else if(id===4){
     const u=ease((t-60.66)/1.14),mix=ease((t-60.69)/.15);
     const glance=ease((t-65.89)/.97),lean=.86*(1-u)+.075*u+glance*.29+part.voice*.024*u;
     const stand=g=>{
       room.keys(g);
       drawWalker(g,4,2050,680,{mode:'walk',step:.32,dir:-1,pace:0,lean,
         prop:keysGrip(1-ease((u-.14)/.68))});
     };
     dissolve(c,2050,mix,seated,stand);
   }else{
     const u=ease((t-61.44)/1.03),mix=ease((t-61.51)/.15);
     const stand=g=>{
       g.save();g.translate(961,326);g.scale(.454,.454);room.exchange.tablet(g);g.restore();
       drawWalker(g,1,1302-29*u,680,{mode:'walk',step:.1,dir:-1,pace:0,
         seat:1-u,bend:.167*(1-u),lean:.21*(1-u)+.09*sin(u*pi)+.21*ease((t-64)/1.35),
         prop:{x:1260,y:501,strength:1-u,far:{x:1227,y:492,strength:1-u}}});
     };
     dissolve(c,1300,mix,seated,stand);
   }
 }
 // Composite complete poses, rather than fading individual limbs. This
 // keeps the drawing opaque even if someone is walking behind the player.
 let fork,blend;
 function dissolve(c,x,t,first,last){
   if(t<=0)return first(c);
   if(t>=1)return last(c);
   const ox=Math.round(x)-288,oy=125;
   if(!fork){fork=layer(1152,1152,()=>{});blend=layer(1152,1152,()=>{})}
   const a=fork.getContext('2d'),b=blend.getContext('2d');
   a.clearRect(0,0,1152,1152);
   a.save();a.globalCompositeOperation='lighter';
   for(const [draw,alpha] of [[first,1-t],[last,t]]){
     b.clearRect(0,0,1152,1152);
     b.save();b.scale(2,2);b.translate(-ox,-oy);draw(b);b.restore();
     a.globalAlpha=alpha;a.drawImage(blend,0,0);
   }
   a.restore();c.drawImage(fork,ox,oy,576,576);
 }
 function keysGrip(t){
   return {x:1956,y:497,strength:t,far:{x:1918,y:496,strength:t}};
 }
 function drawWalker(c,i,x,y,opt){
   ground(c,x,y,37);ClassCast.draw(c,i,x,y,height[i],opt);
 }
 // The instruments stay on the desk while roc stands up to write.
 function workstation(atlas){
   const laptop=piece(atlas,'M1682 298H1771L1810 377L1821 373H1860V387H1920V373H2009V414H1682Z');
   const keys=piece(atlas,'M1823 374H1860V391H1823Z');
   const f=seats[4];
   return c=>{
     c.save();c.translate(f.x,f.y);c.scale(f.k,f.k);
     laptop(c);c.translate(36,0);keys(c);c.translate(35,0);keys(c);c.restore();
   };
 }
 const desks=[903,1140,1584,1825];
 function furniture(c){
   desks.forEach(x=>desk(c,x));[1075,1304,1518,1744,2002].forEach(x=>chair(c,x));
 }
 function roomLayer(c,bg){
   c.fillStyle='white';c.fillRect(0,0,W,H);c.drawImage(bg,0,0,863,724,0,0,863,724);
   furniture(c);desks.filter(x=>x!==1140).forEach(x=>desk(c,x,true));
 }
 function chalk(c,written,sheet){
   if(!written)return;
   c.save();c.translate(75,246);c.scale(445/1154,.5);
   const stages=4*written;
   c.beginPath();
   for(let row=0;row<4;row++)c.rect(0,60+row*113,1154*clamp(stages-row),112);
   c.clip();c.drawImage(sheet,0,0);c.restore();
 }
 function clock(c,seconds){
   if(seconds<1)return;
   c.fillStyle='#fffefd';c.fillRect(484,136,131,34);
   const value='21:'+String(30+Math.floor(seconds/60)).padStart(2,'0')+':'+String(Math.floor(seconds%60)).padStart(2,'0');
   const bars=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
   const path=['M2 0L11 0','M12 1L12 9','M12 12L11 20','M10 21L1 21','M0 20L.6 12','M1 9L1.5 1','M2 10.5L11 10.5'];
   c.save();c.translate(490,141);c.transform(1,0,-.06,1,0,0);
   for(const digit of value){
     if(digit===':'){
       shape(c,'M3 6L3 7 M3 15L3 16',null,'#604437',2.8);c.translate(10,0);continue
     }
     path.forEach((d,i)=>{if(bars[+digit].includes('abcdefg'[i]))shape(c,d,null,'#674c3f',2.52)});
     c.translate(17,0);
   }c.restore();
 }
 function bubble(c,text,x,y,scale,lo,hi){
   const size=Math.max(22,Math.min(36,16.4/scale));
   c.save();c.font=size+'px "STKaiti","Kaiti SC",KaiTi,"Songti SC",serif';c.textAlign='center';
   const lines=[];let curr='';
   for(const ch of text){
     if(curr&&c.measureText(curr+ch).width>Math.min(420,hi-lo-94)){lines.push(curr);curr=''}
     curr+=ch;
   }lines.push(curr);
   if(lines.length===2&&curr.length<4){
     const middle=Math.ceil(text.length/2);lines[0]=text.slice(0,middle);lines[1]=text.slice(middle);
   }
   const w=Math.max(size*2.28,...lines.map(t=>c.measureText(t).width+size*1.44)),h=size*(lines.length*1.22+.83);
   const mid=Math.max(lo+w/2+9,Math.min(hi-w/2-9,x)),tail=Math.max(17-w/2,Math.min(w/2-17,x-mid));
   c.translate(mid,Math.max(h+18,y-25));
   c.fillStyle='#fffefa';c.strokeStyle=ink;c.lineWidth=1.55;
   c.beginPath();c.roundRect(-w/2,-h,w,h,Math.min(20,.3*h));c.fill();c.stroke();
   shape(c,'M'+(tail-10)+' -1L'+(tail+1)+' 13L'+(tail+6)+' -1',paper,ink,1.6);
   c.fillStyle='#422f2c';lines.forEach((line,i)=>c.fillText(line,0,-h/2+size*(.305+(i-(lines.length-1)/2)*1.22)));c.restore();
 }
 class MusicRoom{
   static get doorClosed(){return .892}
   constructor(canvas){
     this.canvas=canvas;this.focus=434;
     this.ready=Promise.all([load('art-room.webp'),load('art-players.webp'),load('art-exchange.webp'),ClassCast.jiu,ClassCast.ready]).then(([base,people,swap,hoodie])=>{
       people=pencilLayer(people);
       this.base=layer(W,H,c=>roomLayer(c,base));
       this.band=seats.map(f=>joints(f.harp?hoodie:people,f));this.exchange={guitar:piece(swap,'M1240 185H1942V676H1240Z')};
       this.keys=workstation(people);
       this.exchange.tablet=piece(people,'M465 307H568L600 412L600 418H465Z');
       this.ink=layer(1154,545,c=>{
         Cleanup.writeChalk(c,1154,545);c.globalCompositeOperation='source-in';c.fillStyle='#594138';c.fillRect(0,0,1154,545);
       });
     });
   }
   // Track whichever actor has the floor without moving a wide desktop view.
   render(s,dt){
     if(!this.base)return;
     const cvs=this.canvas,w=cvs.clientWidth,h=cvs.clientHeight;
     if(!w||!h)return;
     const dpr=Math.min(2.75,devicePixelRatio||1);
     const width=Math.round(w*dpr),high=Math.round(h*dpr);
     if(cvs.width!==width||cvs.height!==high){cvs.width=width;cvs.height=high}
     const c=cvs.getContext('2d');
     const framing=s.span||(s.night?960:s.says.length>2?1168:s.meet?lerp(925,800,ease(s.meet.walk/2)):800);
     this.span=dt<0||!this.span?framing:lerp(this.span,framing,1-Math.exp(-dt*5.2));
     const scale=w>=1030||w/h>2.75?Math.min(w/W,h/H):Math.min(w/this.span,h/H);
     const view=w/scale;
     const tx=Math.min(W-view/2,Math.max(view/2,s.focus));
     if(view>=W||dt<0||!Number.isFinite(this.focus)){
       this.focus=view>=W?W/2:tx;this.panSpeed=0;
     }else{
       // A damped pan eases into each cut in the dialogue. Preserve velocity
       // when a speaker changes mid-move, even if a line was skipped.
       const delta=this.focus-tx,omega=10,k=Math.exp(-omega*dt);
       const v=(this.panSpeed||0)+omega*delta;
       this.focus=tx+(delta+v*dt)*k;
       this.panSpeed=((this.panSpeed||0)-omega*v*dt)*k;
       this.focus=Math.max(view/2,Math.min(W-view/2,this.focus));
     }
     const left=this.focus-view/2;
     c.setTransform(dpr,0,0,dpr,0,0);
     c.fillStyle=s.night?dark:'white';c.fillRect(0,0,w,h);
     c.translate(-left*scale,(h-H*scale)/2);c.scale(scale,scale);
     c.lineCap=c.lineJoin='round';
     c.drawImage(this.base,0,0);
     clock(c,s.time);chalk(c,s.written,this.ink);
     if(s.night){this.night(c,s);return}
     exitDoor(c,this.base,s.door,false,s.phase==='live'?s.age:0);
     // Leave the open bags by the door after the instruments have been
     // collected.  The flap swings away, revealing a guitar already inside.
     const go=s.meet?s.meet.walk:10;
     const pickups=[4.1,0,1.06],bagX=[855,0,784];
     for(const i of [2,0]){
       const x=bagX[i],u=ease((go-pickups[i]+.19)/.22),tilt=i===2?-.036:.05;
       caseByDoor(c,x,tilt,true);
       if(u<1){
         c.save();c.translate(x-34,0);c.scale(1-u,1);caseByDoor(c,34,tilt,false);c.restore();
       }
     }
     if(s.meet){
       const count=s.meet.count;
       const line=[108,401,546,759,254],depart=[1.82,.86,.16,.14,1.54],arrive=[4.85,3.62,3.28,2.95,6.02];
       if(go<arrive[1]-.12)desk(c,1140,true);
       if(go<arrive[4]+.42)this.keys(c);
       if(go<arrive[1]+.42){
         c.save();c.translate(961,326);c.scale(.454,.454);this.exchange.tablet(c);c.restore();
       }
       for(const i of [4,3,2,1,0]){
         const origin=line[i],start=depart[i],end=arrive[i],pickup=pickups[i];
         const progress=clamp((go-start)/(end-start));
         // Linear cruise with short smooth ramps at both ends.
         const travel=(a,b)=>{
           const v=clamp((go-a)/(b-a)),d=Math.min(.28,.17/(b-a));
           return (v<d?v*v/(2*d):v>1-d?1-d-(1-v)**2/(2*d):v-d/2)/(1-d);
         };
         let pos=lerp(origin,X[i],travel(start,end)),pause=0;
         if(pickup){
           const stop=bagX[i]-42;
           pos=go<pickup?lerp(origin,stop,travel(start,pickup)):lerp(stop,X[i],travel(pickup+.18,end));
           pause=ease((go-pickup+.2)/.2)*(1-ease((go-pickup-.18)/.19));
         }
         const stride=pos-origin;
         const settle=ease((go-end)/.38),change=ease((go-end-.28)/.094);
         const seated=g=>{
           const bounce=sin(clamp((go-end-.32)/.32)*pi);
           g.save();g.translate(0,-bounce*[3,2,2,3,0][i]);
           this.band[i](g,.035*bounce,0);g.restore();
         };
         if(change===1){seated(c);continue}
         const x=pos+settle*[-14,22,33,10,0][i],y=i===3?680:621+59*ease((x-600)/76);
         const mode=s.meet.photo?(i===3?'camera':'certificate'):'walk';
         const turn=mode==='camera'||(i===3&&go<.13)||(progress>=1&&i!==0);
         const bend=[.022,.167,.168,.028,0][i]*settle+.089*pause+(i===0||i===3?.052:0)*sin(pi*settle);
         const lean=[.12,.21,.16,.14,.86][i]*settle+.3*pause;
         const pace=ease((go-start)/.17)*(1-ease((go-end+.17)/.17))*(1-pause);
         let prop;
         if(pickup&&go>pickup-.19){
           const reveal=ease((go-pickup+.19)/.22),lift=ease((go-pickup+.015)/.34);
           const gx=lerp(bagX[i],lerp(x+26,i===0?988:1470,settle),lift);
           const gy=lerp(604,lerp(y-height[i]*.43,i===0?432:485,settle),lift);
           prop={x:gx+(turn?-8:8),y:gy-5-53*(1-lift),strength:reveal,
             far:i===0?{x:1053,y:409,strength:settle}:{x:1450,y:480,strength:settle},
             draw:ctx=>{
             ctx.globalAlpha*=reveal;ctx.translate(gx,gy);ctx.rotate(lerp(-1.28,-.86,lift)*(1-settle));ctx.scale(.314,.314);
             ctx.translate(-1533,-428);this.exchange.guitar(ctx);
           }};
         }
         if(settle&&i===1)prop={x:1260,y:501,strength:settle,far:{x:1227,y:492,strength:settle}};
         if(settle&&i===4)prop=keysGrip(settle);
         // Lead with the shoulders as the last foot lands. Keep the guitar
         // in world space during a turn instead of mirroring the instrument.
         const pivot=Math.max(i!==0?sin(pi*clamp((go-end+.144)/.288)):0,
           i!==3?1-ease((go-start+.18)/.24):sin(pi*clamp(go/.26)));
         const walking=g=>{
           const opt={mode,dir:turn?-1:1,step:mode==='walk'?stride/strides[i]:s.time*.22,
             pace,bend:bend+.008*pivot,lean,prop,seat:settle,turn:pivot};
           drawWalker(g,i,x,y,opt);
         };
         dissolve(c,x,change,walking,seated);
       }
       if(go>=arrive[1]-.12)desk(c,1140,true);
       if(count)bubble(c,count,760,680-height[3],scale,left,left+view);
       if(s.glow){
         c.save();c.globalAlpha=ease((s.glow-.51)/.4);
         c.fillStyle='white';c.fillRect(0,0,W,H);c.globalAlpha=s.glow;
         const g=c.createRadialGradient(704,361,3,704,361,390);g.addColorStop(0,'white');g.addColorStop(.3,'#fffceeeb');g.addColorStop(1,'#fff8e100');
         c.fillStyle=g;c.fillRect(200,0,962,724);c.restore();
       }
       return;
     }
     // Each player has their own score and reactions, synced to the recording.
     const tail=s.phase==='live'?s.age:0;
     for(const i of [0,1,2,4,3]){
       if(i===3)desk(c,1140,true);
       const part=Ensemble.play(s,i);
       const seated=g=>this.band[i](g,part.nod,part.arm,0,part);
       if(i===3&&tail>57.55||i===1&&tail>61.44||i===4&&tail>60.66)
         releasePlayer(c,this,i,tail,part,seated);
       else seated(c);
     }
     if(tail>0)Ensemble.responses(c,tail);
     for(const [id,msg,shift=0] of s.says){
       let x=[1003,1256,1506,1707,1891,765][id], y=[286,355,355,313,318,248][id]+shift;
       if(id===3&&tail>60)x=1676-stepsToDoor(tail);
       if(x<left-5||x>left+view+5)continue;
       c.save();
       c.globalAlpha*=s.bubble??1;
       bubble(c,msg,x,y+(1-c.globalAlpha)*10,scale,left,left+view);
       c.restore();
     }
   }
   night(c,s){
     const p=s.progress;
     desk(c,1140,true);
     c.fillStyle='#15162aec';c.fillRect(0,0,W,H);
     const k=1-ease((p-.837)/(MusicRoom.doorClosed-.837));
     const glow=c.createRadialGradient(762,560,24,762,560,782);
     glow.addColorStop(0,'#ffda979a');glow.addColorStop(.4,'#edbf8b4a');glow.addColorStop(1,'#b8765a00');
     c.save();c.globalAlpha=k;c.fillStyle=glow;c.fillRect(0,0,W,H);c.restore();
     const fade=c.createLinearGradient(0,0,0,724);
     fade.addColorStop(0,dark);fade.addColorStop(.17,'#25263700');
     fade.addColorStop(.96,'#25263700');fade.addColorStop(1,dark);
     c.fillStyle=fade;c.fillRect(0,0,W,H);
     exitDoor(c,this.base,k,true);
     if(!this.actor)this.actor=layer(352,492,()=>{});
     const body=this.actor.getContext('2d');
     for(let i=0;i<5;i++){
       const span=X[i]-813;
       const end=[.156,.315,.476,.638,.8][i],start=Math.max(0,end-span/1920);
       const u=clamp((p-start)/(end-start));
       // Step over the threshold, then disappear behind the left jamb.
       // The person and bag always remain opaque.
       const pass=clamp((p-end+.061)/.096);
       if(pass>=1)continue;
       const distance=span*u+(p>end?(p-end)*1920:0)+pass*pass*197,x=X[i]-distance;
       c.save();c.beginPath();c.rect(672,0,W-672,H);c.clip();
       ground(c,x,680-26*ease((pass-.25)/.75),45);
       body.clearRect(0,0,352,492);
       const pace=ease(distance/35);
       ClassCast.draw(body,i,176,466-ease((pass-.25)/.75)*26,height[i],{mode:'exit',dir:-1,pace,step:distance/strides[i]});
       body.save();body.globalCompositeOperation='source-atop';
       body.globalAlpha=.62-.56*ease((1550-x)/718);
       body.fillStyle='#17172a';body.fillRect(0,0,352,492);body.restore();
       c.drawImage(this.actor,x-176,214);c.restore();
     }
   }
 }
 window.MusicRoom=MusicRoom;
})();
