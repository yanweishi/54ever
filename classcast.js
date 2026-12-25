// 一教 · profile puppets, photo poses and the walk home.
// Anchors and masks are in their original sheet's pixel coordinates.
(() => {
  'use strict';
  const {piece}=window.PaperJoints;
  const pi=Math.PI;
  const smooth=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
  const axis=([x,y],[u,v])=>Math.atan2(u-x,v-y);
  const distance=([x,y],[u,v])=>Math.hypot(u-x,v-y);
  // A single scale for the 442-unit door and the five friends, in room coordinates.
  const heights=[175,163,169,160,185].map(cm=>Math.round(cm*2.32));
  const strides=heights.map((h,i)=>h*(i===3?.47:.62));

  const students=[
    {top:25,hip:[197,459],knee:[257,625],ankle:[297,775],sole:43,foot:.39,r:35,
     shoulder:[191,277],elbow:[150,396],palm:[116,522],
     torso:'M69 5H331V301L246 308Q258 416 245 452L151 449Q145 423 152 381L151 300L69 268Z',
     arm:'M154 290Q167 234 203 249Q228 256 211 314L150 473L144 502L141 526L130 561H83V473Z',
     leg:'M153 467Q153 440 182 444L212 444Q233 446 238 454L246 475L287 594L330 744L396 756V844H269L215 588Z'},
    {top:103,hip:[548,486],knee:[581,625],ankle:[623,778],sole:43,foot:.38,r:41,
     shoulder:[534,327],elbow:[501,420],palm:[465,545],
     torso:'M419 77H683V372L599 389L599 478L504 478Q496 464 503 428L503 347L419 322Z',
     arm:'M507 329Q531 279 556 322Q566 343 524 410L496 517L489 547L480 577H439V496Z',
     leg:'M504 495Q504 475 519 472L574 471Q590 471 590 494L622 628L678 755L719 757V845H599L552 616Z'},
    {top:97,hip:[876,483],knee:[932,621],ankle:[969,766],sole:54,foot:.35,r:33,
     shoulder:[858,322],elbow:[825,422],palm:[796,536],
     torso:'M742 73H991V325L930 340Q927 410 924 466L828 468Q818 455 825 391L826 338L742 312Z',
     arm:'M828 319Q858 270 883 302Q894 325 872 361L842 480L821 517L820 535L813 550L803 567H767V488Z',
     leg:'M833 482Q833 462 850 462L911 460Q918 464 924 489L968 610L1005 740L983 752L1070 765V841H946L896 619Z'},
    // The short sweatshirt leaves the hips and both knees free to move.
    {top:40,stride:.47,hip:[719,546],knee:[796,727],ankle:[861,922],sole:68,foot:.26,r:45,
     shoulder:[687,320],elbow:[659,458],palm:[625,609],
     torso:'M568 5H833V518L789 552L653 564L657 505L636 443L640 356L570 322Z',
     arm:'M640 346Q652 269 703 278Q740 290 721 370L683 494L667 561L653 580L641 631L620 650L591 638L604 568L611 504Z',
     leg:'M662 564L673 544L780 538L829 684L908 905L993 916V1007H817L749 755L712 650Z'},
    {top:19,hip:[1593,468],knee:[1646,615],ankle:[1696,775],sole:44,foot:.37,r:36,
     shoulder:[1566,268],elbow:[1532,384],palm:[1505,518],
     torso:'M1471 7H1722V346L1652 369L1660 467L1535 462L1528 288L1471 208Z',
     arm:'M1528 279Q1555 209 1591 245Q1608 260 1592 305L1535 489L1529 518L1518 554H1469V470Z',
     leg:'M1543 451L1634 450L1688 603L1747 753L1814 748V843H1681L1617 623Z'}
  ];
  // Keep bags and straps on the trunk while the near sleeve swings over them.
  const carried={
    0:{top:22,hip:[277,451],knee:[342,604],ankle:[388,750],sole:43,foot:.41,r:34,
       shoulder:[264,265],elbow:[222,372],palm:[195,503],
       torso:'M62 4H419V306L330 322L329 435L244 429L231 502L218 502L217 477L185 471L175 504H62Z',
       bagHem:[52,15,'M114 448L178 453L175 488Q143 493 114 484Z'],
       arm:'M227 306Q240 218 280 247Q309 272 267 348L231 448L216 476L218 535L179 549L169 516L182 475Z',
       leg:'M230 426L318 426L374 592L416 721L487 732V821H359L301 594Z'},
    1:{top:102,hip:[713,473],knee:[760,602],ankle:[816,752],sole:41,foot:.41,r:40,
       shoulder:[703,321],elbow:[662,414],palm:[633,527],
       torso:'M507 42H831V314L771 370L766 455L669 459L662 514L655 514L656 506L626 499L619 525H507Z',
       bagHem:[46,19,'M563 475L620 471L616 497Q586 507 566 503Z'],
       arm:'M679 324Q694 285 717 306Q738 329 708 377L660 506L659 526L650 556H605L619 511L627 499Z',
       leg:'M670 451L760 454L815 611L856 727L914 740V819H781L726 614Z'},
    4:{top:16,hip:[1141,458],knee:[1208,615],ankle:[1253,744],sole:44,foot:.37,r:37,
       shoulder:[1117,269],elbow:[1084,388],palm:[1055,499],
       torso:'M965 8H1280V305L1189 314L1203 443L1179 442L1176 453L1092 445L1055 433L970 428Z',
       arm:'M1089 268Q1104 213 1134 240Q1163 262 1127 342L1084 470L1073 513L1065 539H1028V497L1041 454Z',
       leg:'M1091 434L1182 438L1253 613L1299 729L1365 719V814H1220L1163 603Z'}
  };

  function half(c,origin,angle,r){
    c.save();c.translate(...origin);c.rotate(angle);
    c.beginPath();c.arc(0,0,r,pi/2,pi*1.5);
    c.lineTo(0,-600);c.lineTo(650,-600);c.lineTo(650,600);c.lineTo(0,600);
    c.closePath();c.restore();c.clip();
  }
  function rig(sheet,p){
    const a=axis(p.hip,p.knee),b=axis(p.knee,p.ankle);
    const upper=distance(p.hip,p.knee),lower=distance(p.knee,p.ankle);
    const u=axis(p.shoulder,p.elbow),v=axis(p.elbow,p.palm);
    // A rounded overlap inside each cuff, knee and ankle prevents gaps.
    const limbs=tint=>({
      thigh:piece(sheet,p.leg,c=>half(c,p.knee,-pi/2-a,p.r),tint),
      shin:piece(sheet,p.leg,c=>{
        half(c,p.knee,pi/2-b,p.r);
        half(c,p.ankle,-pi/2-b,13)
      },tint),
      shoe:piece(sheet,p.leg,c=>half(c,p.ankle,pi/2-b,24),tint),
      sleeve:piece(sheet,p.arm,c=>half(c,p.elbow,-pi/2-u,23),tint),
      wrist:piece(sheet,p.arm,c=>half(c,p.elbow,pi/2-v,23),tint)
    });
    const [hx,hy]=p.hip;
    const waist=piece(sheet,'M'+(hx-44)+' '+(hy-55)+'H'+(hx+44)+'V'+(hy+33)+'H'+(hx-44)+'Z',c=>{
      c.beginPath();c.ellipse(hx,hy-11,43,42,0,0,2*pi);c.clip();
    });
    return {...p,a,b,u,v,upper,lower,sleeveLength:distance(p.shoulder,p.elbow),
      span:upper+lower+p.sole+p.hip[1]-p.top-8,
      hem:p.bagHem&&piece(sheet,p.bagHem[2]),waist,
      body:piece(sheet,p.torso),near:limbs(),far:limbs('rgba(40,34,65,.22)')};
  }
  function at(c,part,origin,x,y,rotation){
    c.save();c.translate(x,y);c.rotate(rotation);c.translate(-origin[0],-origin[1]);
    part(c);c.restore();
  }
  function foot(p,t,pace,near){
    // Follow the moving ground for half a cycle, then roll off the toe.
    const swing=Math.max(0,t*2-1);
    const roll=pace*(.35*smooth((t-.43)/.15)*(1-smooth((t-.61)/.21))
      -.145*(1-smooth(t/.08)+smooth((t-.83)/.15)));
    const pivot=roll>0?68:-19;
    const x=p.span*((p.stride??.62)*pace*(.25-t+smooth(swing))+(1-pace)*(near ? .024 : -.027))
        +p.sole*Math.sin(roll)+pivot*(1-Math.cos(roll));
    const y=-p.sole*Math.cos(roll)-pivot*Math.sin(roll)-28*pace*Math.sin(pi*swing);
    return {x,y,roll};
  }
  function leg(c,p,parts,{x,y,roll},hipY){
    const dy=y-hipY,angle=Math.atan2(x,dy);
    const d=Math.min(p.upper+p.lower-.1,Math.hypot(x,dy));
    const bend=(a,b)=>Math.acos(Math.min(1,(d*d+a*a-b*b)/(2*d*a)));
    const thigh=angle+bend(p.upper,p.lower),shin=angle-bend(p.lower,p.upper);
    if(p.stride===.47){
      c.save();c.translate(x,y);c.rotate(p.b-shin);
      c.fillStyle='#524644';c.beginPath();c.ellipse(0,1,40,23,-.31,0,2*pi);c.fill();c.restore();
    }
    at(c,parts.shoe,p.ankle,x,y,p.foot+roll);
    const kx=p.upper*Math.sin(thigh),ky=hipY+p.upper*Math.cos(thigh);
    at(c,parts.shin,p.knee,kx,ky,p.b-shin);
    at(c,parts.thigh,p.hip,0,hipY,p.a-thigh);
  }
  function arm(c,p,parts,swing,far,reach,grip,instrument){
    const x=p.shoulder[0]+(far?30:0),y=p.shoulder[1];
    let armAngle=(far ? .018 : -.06)-.26*swing+1.25*reach;
    let handAngle=armAngle+.115-.06*swing+.7*reach;
    if(grip){
      const normalArm=armAngle,normalHand=handAngle;
      const dx=grip.x-x,dy=grip.y-y,L=p.sleeveLength,R=distance(p.elbow,p.palm);
      const d=Math.max(Math.abs(L-R)+.1,Math.min(Math.hypot(dx,dy),L+R-.1));
      const axis=Math.atan2(dx,dy);
      armAngle=axis-Math.acos((d*d+L*L-R*R)/(2*d*L));
      handAngle=axis+Math.acos((d*d+R*R-L*L)/(2*d*R));
      const amount=grip.strength??1;
      armAngle=normalArm+(armAngle-normalArm)*amount;
      handAngle=normalHand+(handAngle-normalHand)*amount;
    }
    at(c,parts.sleeve,p.shoulder,x,y,p.u-armAngle);
    const ex=x+p.sleeveLength*Math.sin(armAngle),ey=y+p.sleeveLength*Math.cos(armAngle);
    at(c,parts.wrist,p.elbow,ex,ey,p.v-handAngle);
    if(instrument){
      const r=distance(p.elbow,p.palm);
      c.save();c.translate(ex+r*Math.sin(handAngle),ey+r*Math.cos(handAngle));
      c.rotate(.14-handAngle*.32);instrument(c);c.restore();
    }
  }
  function stroll(c,p,t,pace,bend,leanIn,prop,seat,id,turn){
    const swing=pace*Math.cos(2*pi*t);
    const far=foot(p,(t+.5)%1,pace,false),near=foot(p,t,pace,true);
    // Set down one heel before the other.  Keep both feet attached to the
    // animated shins as knees fold up onto the desk or under the chair.
    if(seat){
      const scale=p.span/heights[id],rise=[166,0,0,77,0][id],reach=[69,75,71,49,0][id];
      near.x+=scale*reach*seat;far.x+=scale*reach*seat*(id===2?1.63:.73);
      near.y-=scale*rise*smooth(seat*1.18);
      far.y-=scale*(rise+(id===2?21:0))*smooth((seat-.15)/.85);
      near.roll-=.065*seat;far.roll-=.132*seat;
    }
    const length=p.upper+p.lower-1;
    const hipY=-length-p.sole+2*pace+20*swing*swing+bend*p.span;
    const lean=(id===3?.035:.012)*Math.sin(2*pi*t)*pace+.015*pace+leanIn;
    c.save();c.translate(0,hipY);c.rotate(lean);c.translate(-p.hip[0],-p.hip[1]);
    // Convert the tablet, keyboard or guitar grip to the local shoulder
    // coordinates before either sleeve is painted.
    const target=point=>{
      if(!point||point.x==null)return;
      const local=c.getTransform().inverse().multiply(prop.world).transformPoint(point);
      return {x:local.x,y:local.y,strength:point.strength};
    };
    arm(c,p,p.far,-swing,true,leanIn,target(prop?.far));
    c.restore();
    leg(c,p,p.far,far,hipY);leg(c,p,p.near,near,hipY);
    if(p.waist&&(bend||leanIn))at(c,p.waist,p.hip,0,hipY,lean*.48);
    c.save();c.translate(0,hipY);c.rotate(lean);c.translate(-p.hip[0],-p.hip[1]);
    if(turn>.62){
      const head=faces[id];
      c.save();c.beginPath();c.rect(p.hip[0]-33,head.seam,66,51);
      if(id===3){
        c.moveTo(593,245);c.lineTo(674,252);c.lineTo(729,248);c.lineTo(760,256);
        c.lineTo(846,305);c.lineTo(846,590);c.lineTo(593,590);c.closePath();
      }else c.rect(0,head.seam+26,2000,1000);
      c.clip();p.body(c);c.restore();
      c.save();c.translate(p.hip[0]+head.offset,head.seam+6);
      c.scale(head.k,head.k);c.translate(-head.x,-head.chin);head.face(c);c.restore();
    }else p.body(c);
    // The source hand hides a patch of the gig bag. Continue its seam
    // behind the animated sleeve with a strip from the same bag.
    if(p.hem)at(c,p.hem,[0,0],p.bagHem[0],p.bagHem[1],0);
    if(prop?.draw){
      c.save();c.setTransform(prop.world);prop.draw(c);c.restore();
    }
    arm(c,p,p.near,swing,false,leanIn,target(prop),prop?.harmonica);
    c.restore();
  }

  function pose(sheet,x,footY,top,body,arm,pivot){
    return {x,footY,span:footY-top,body:piece(sheet,body),arm:arm&&piece(sheet,arm),pivot};
  }
  function stand(c,p,t){
    const wave=Math.sin(2*pi*t);
    c.rotate(.004*wave);
    c.scale(1,1+.0025*Math.cos(2*pi*t));
    c.translate(-p.x,-p.footY);
    p.body(c);
    if(p.arm)at(c,p.arm,p.pivot,...p.pivot,.021*wave);
  }

  // The harmonica covers the underside of her face in the seated pose.
  // Complete the jaw, neck and far lock once, so the same head can turn
  // during the walk and the hands can lower without leaving holes.
  function hoodieHead(sheet){
    const portrait=piece(sheet,'M1110 128H1440V398Q1335 388 1309 412L1301 365L1295 355Q1270 350 1262 358L1213 358L1185 350L1110 350Z');
    const tile=document.createElement('canvas');tile.width=340;tile.height=310;
    const c=tile.getContext('2d');c.translate(-1105,-125);
    const fill=(path,color,line,width=1.5)=>{
      const shape=new Path2D(path);
      if(color){c.fillStyle=color;c.fill(shape)}
      if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(shape)}
    };
    fill('M1187 310Q1190 357 1182 382Q1178 400 1184 406Q1182 396 1189 391Q1193 411 1213 414L1200 402Q1234 416 1272 405L1328 394L1347 327Z','#493933','#3b2c28');
    for(let j=0;j<19;j++){
      const x=1188+j*4;
      fill('M'+x+' 345q-7 43 '+(6+j%4)+' '+(54+5*Math.cos(j)),null,['#a27a5c80','#dcaa785e','#2b212796'][j%3],1.5);
    }
    fill('M1246 371L1265 398Q1280 392 1297 370L1301 331Z','#e8a881','#86553f');
    fill('M1203 332Q1211 357 1234 370Q1257 383 1293 351L1295 325Z','#ffdbbe','#8f513d',1.65);
    for(let j=0;j<80;j++){
      fill('M'+(1225+j*23%37)+' '+(356+j*13%11)+'l5 -4',null,['#ba6b4420','#fff6d936'][j%2],1);
    }
    portrait(c);
    return ctx=>ctx.drawImage(tile,1105,125);
  }
  const load=src=>{const img=new Image();img.src=src;return img.decode().then(()=>img)};
  let walkers,portraits,returning,faces;
  const jiu=load('art-jiu.webp');
  const ready=Promise.all([load('art-students.webp'),load('art-awards.webp'),load('art-departures.webp'),jiu])
    .then(([people,awards,bags,hoodie])=>{
      // At the middle of each turn show the four familiar frontal portraits
      // and the same oval-dot eyes and shoulder-length hair in every pose.
      faces=[
        {x:261,chin:195,seam:198,offset:6,k:1,face:piece(awards,'M114 0H400V180L294 173L282 203H228L221 177H114Z')},
        {x:604,chin:236,seam:251,offset:1,k:.94,face:piece(awards,'M471 59H734V228L642 221L625 248H581L575 221H471Z')},
        {x:923,chin:236,seam:243,offset:0,k:.91,face:piece(awards,'M788 14H1050V225L950 223L942 247H901L894 222H788Z')},
        {x:1283,chin:370,seam:217,offset:-5,k:1,face:hoodieHead(hoodie)},
        {x:1624,chin:192,seam:199,offset:4,k:1,face:piece(awards,'M1486 0H1776V170L1655 168L1647 210H1599L1597 170H1486Z')}
      ];
      walkers=students.map((p,i)=>rig(i===3?hoodie:people,p));
      returning=walkers.map((p,id)=>carried[id]?rig(bags,carried[id]):p);
      portraits=[
        pose(awards,261,816,18,'M110 0H393V826H110Z'),
        pose(awards,604,816,72,'M465 0H733V826H465Z'),
        pose(awards,923,816,73,'M774 0H1055V826H774Z'),
        pose(hoodie,222,1003,39,'M60 7H314V264L266 315L266 393L323 451L325 705V1024H60Z',
          'M165 305Q194 238 243 286L262 306L296 251L314 129L392 117L391 284L352 368L297 405Q254 433 183 367Z',[221,307]),
        pose(awards,1624,816,9,'M1475 0H1777V826H1475Z')
      ];
    });
  // step counts complete two-step cycles. pace=0 lets friends keep their
  // cases on while they wait for the person ahead to clear the door.
  function draw(c,id,x,y,h,{mode='idle',dir=1,step=0,pace=1,bend=0,lean=0,prop,seat=0,turn=0}={}){
    if(!walkers||!walkers[id])return;
    const still=mode==='certificate'||mode==='camera';
    const model=still?portraits[id]:(mode==='exit'?returning:walkers)[id];
    const t=step-Math.floor(step),scale=h/model.span;
    if(prop)prop.world=c.getTransform();
    c.save();c.translate(x,y);c.scale(mode==='certificate'?scale:Math.sign(dir||1)*scale*(1-.075*turn),scale);
    if(still)stand(c,model,t);
    else stroll(c,model,t,mode==='walk'||mode==='exit'?Math.min(1,Math.max(0,pace)):0,bend,lean,prop,seat,id,turn);
    c.restore();
  }
  window.ClassCast={ready,draw,heights,strides,jiu,hoodieHead};
})();
