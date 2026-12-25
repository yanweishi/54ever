// Time in the rehearsal: bell clip 09.56–12.56, then 19.00–86.00.
// Keyframes refer to each clip, never to the screen refresh or crank speed.
window.Ensemble=(()=>{
 'use strict';
 const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
 const {sin,cos,PI}=Math;
 function curve(t,keys){
   let i=2;
   while(i<keys.length&&t>keys[i])i+=2;
   if(i===keys.length)return keys[i-1];
   return keys[i-1]+(keys[i+1]-keys[i-1])*ease((t-keys[i-2])/(keys[i]-keys[i-2]));
 }
 const windowed=(t,a,b,f=.22)=>ease((t-a)/f)*ease((b-t)/f);
 const phrases=(t,ranges,f=.18)=>ranges.reduce((sum,[a,b])=>sum+windowed(t,a,b,f),0);
 // Guitar transients and filled-in weak beats (centiseconds). The second
 // attempt breathes and slows down. Don't extrapolate a fixed tempo past it.
 const attacks=[332,381,418,463,505,548,588,633,676,718,760,803,843,888,929,968,1010,1053,1095,1138,1180,1222,1264,1306,1348,1390,1432,1474,1515,1562,1613,1664,1716,1768,1817,1851,1892,1936,1979,2020,2058,2098,2140,2180,2222,2263,2306,2352,2396,2436,2476,2520,2559,2606,2645,2683,2726,2769,2812,2854,2892,2932,2979,3021,3061,3103,3145,3189,3234,3277,3320,3363,3404,3444,3486,3527,3566,3615,3656,3695,3733,3776,3821,3869,3931,3982,4022,4081,4137,4196,4261,4304,4359,4408,4466,4528,4594,4663,4706,4759,4810,4852,4921,4966,5013,5063,5107,5147,5205,5260,5316,5376,5431,5488,5560,5627,5690,5741,5796,5835,5883,5940,5979,6041,6081,6158,6201,6260];
 function beatAt(t){
   const n=t*100;let i=1;
   while(i<attacks.length-1&&n>=attacks[i])i++;
   return i-1+(n-attacks[i-1])/(attacks[i]-attacks[i-1]);
 }
 const vocal=[[3.74,7.43],[8.42,12.55],[13.1,17.4],[18.3,22.62],[23.18,27.96],[28.1,32.22],[32.85,37.62],[38.85,40.65],[52.39,56.23],[56.6,58.24]];
 const lead=[[38.22,39.35],[39.58,41.9],[42.2,44.56],[44.95,46.9],[47.2,48.78],[49.03,51.4],[52.65,54.9],[55.11,58.2],[59.88,60.42],[62.64,63.57],[63.7,66.93]];
 const glances=[
  [[1.35,3.16],[19.25,21.64],[25.8,27.41],[37.91,42.5],[57.78,60.76],[63.6,66.34]],
  [[3.75,9.92],[13.2,18.64],[24.4,35.84],[38.65,41.32],[42.03,43.05],[58.6,61.83],[63.55,65.05]],
  [[1.54,4.95],[6.32,8.3],[19.4,22.66],[23.7,25.84],[30.55,31.98],[37.68,41.42],[42.58,44.42],[48.31,52.62],[57.65,61.84],[64.6,66.9]],
  [[.09,2.55],[9.1,12.1],[17.49,18.3],[24.2,26.03],[29.43,31.72],[39.12,40.25],[43.42,45.72],[57.27,60.9],[62,63.6]],
  [[2.74,4.84],[5.86,7.84],[8.72,10.05],[11.18,12.98],[13.35,15.24],[17.3,18.2],[19.72,20.45],[25.71,27.96],[28.53,29.88],[30.52,31.5],[35.34,40.54],[40.88,43.54],[43.8,45.95],[58.02,66.8]]
 ];
 function play(s,i){
   let nod=.013*sin(s.time*2.1+i),arm=0,voice=0,smile=0,lower=1,look=0,shift=0,bow=0;
   const t=s.age,live=s.phase==='live',bell=s.phase==='ring';
   if(s.speaking===i||s.phase==='count'&&i===4){
     nod+=.042*sin(t*7);voice=.2+.8*sin(t*11)**2;
   }
   if(s.laugh&&!bell&&!live){
     nod+=s.laugh*sin(s.time*13+i)*(i===4?.21:.094);
     smile=s.laugh;voice=smile*(.58+.38*cos(s.time*18));
   }
   if(s.chord&&i===0)arm=.155*sin(PI*s.chord);
   if(s.phase==='count'&&i===3)lower=1-ease((t-1.49)/.51);
   if(bell){
     const delay=[.2,.08,.27,.05,0][i],u=t-delay;
     smile=windowed(u,.71,2.85-delay,.38);
     look=windowed(u,.67,2.87-delay,.49);
     voice=smile*(.72+.28*sin(17*u));
     nod+=smile*(.085*sin(15*u)+[.09,.19,.11,.12,0][i]);
     if(i===4){
       nod+=curve(t,[0,0,.32,.095,.77,-.253,1.03,-.19,1.45,.29,1.76,.13,2,.24,2.41,.05,2.66,.11,3,0]);
       bow=curve(t,[0,0,.32,-.018,.87,.145,1.56,-.105,2.02,-.045,2.3,.047,3,0]);
     }
     if(i===3)lower=ease((t-.43)/.53);
   }
   if(live){
     const beat=beatAt(t-[0,.058,.041,.015,.008][i]),active=windowed(t,3.13,[61.9,59.9,62.45,57.45,60.64][i],.37);
     const hold=phrases(t,[[38.35,39.72],[42.99,44.85],[51.38,52.7]],.33);
     look=phrases(t,glances[i],.43);
     nod+=look*[-.158,.166,.151,.126,.232][i];
     // Break the pattern at different times: wait, listen to the chord
     // prompt, then pick the rhythm back up instead of stopping in unison.
     const hesitation=i===0?phrases(t,[[38.62,39.8],[42.53,43.72],[51.5,52.88]],.16)
       :i===2?phrases(t,[[39.1,39.73],[42.07,42.92],[44.25,45.07]],.16)
       :i===1?phrases(t,[[39.3,42.19],[42.67,44.34]],.26):0;
     const marking=active*(1-hold*[.78,.77,.5,.81,.48][i])*(1-hesitation);
     const accent=Math.cos(beat*2*PI/3);
     nod+=marking*(.038*sin(beat*PI+i*.32)+.019*accent);
     arm=marking*[.104,.048,.12,0,.043][i]*(.83+.17*accent)*sin(beat*2*PI+.24*sin(beat*2*PI));
     arm-=hesitation*(i===0?.069:.051);
     nod+=hesitation*[-.095,.108,.092,0,0][i];
     if(i===2)nod+=curve(t,[0,0,39.85,0,40.44,-.12,41.15,.068,42.02,0,42.34,-.138,42.91,.056,43.25,0]);
     if(i===1)voice=phrases(t,vocal)*(.35+.4*sin(t*8.4)**2+.25*cos(t*13)**2);
     if(i===4){
       voice=phrases(t,lead)*(.31+.69*sin(t*11.4)**2);
       nod+=.064*voice*sin(t*7);bow=-.061*look+.018*marking*sin(beat*PI*.66);
     }
     if(i===3){
       lower=curve(t,[0,1,2.36,.93,3.04,0,39.09,0,39.43,1,39.67,1,40.08,0,57.19,0,57.61,1]);
       voice=lower*phrases(t,[[0,.61],[.82,1.53],[1.68,2.27],[2.32,2.98],[39.31,39.84],[60.2,61.76]],.12)*(.45+.53*sin(t*14)**2);
       shift=curve(t,[0,0,39.07,0,39.5,1,39.7,1,40.13,0,43.45,0,44,1,44.49,.94,45.36,0]);
     }
     smile=phrases(t-[0,.18,.11,.04,.27][i],[[39.05,41.24],[42.13,45.73],[48.25,51.73],[60.47,62.8],[63.31,66.95]],.46);
     if(i===2||i===0||t>62.43){
       nod+=smile*(.045*sin(16*t+i)+.045);voice=Math.max(voice,smile*(.36+.58*sin(t*8+i)**2));
     }
   }
   return {nod,arm,voice,smile,look,lower,shift,bow};
 }
 // Two or three warm graphite ticks echo a glance. Their delayed
 // answers follow the take, rather than marking every beat on screen.
 const calls=[
   [38.54,1863,317,-1],[39.31,1750,333,1],[39.99,1271,352,1],
   [41.78,979,329,-1],[42.32,1465,373,-1],[43.61,1760,338,1],
   [44.35,1858,321,-1],[48.94,1558,379,1],[51.77,1066,341,1],
   [57.33,1644,339,-1],[58.58,1852,314,-1],[63.49,2085,259,1],[65.14,1551,373,1]
 ];
 function responses(c,t){
   for(const [start,x,y,side] of calls){
     const u=(t-start)/.66;if(u<0||u>=1)continue;
     c.save();c.translate(x,y);c.scale(side,1);
     c.strokeStyle='#915c43';c.lineWidth=2.7;c.globalAlpha*=windowed(u,0,1,.19);
     for(let j=0;j<3;j++){
       const k=ease((u-j*.08)/.31),angle=-1.08+j*.43;
       const a=cos(angle),b=sin(angle),r=6+9*u;
       const len=k*(j===1?21:13);
       c.beginPath();c.moveTo(a*r,b*r);
       c.quadraticCurveTo(a*(r+len*.45)+1.15,b*(r+len*.45),a*(r+len),b*(r+len));c.stroke();
     }
     c.restore();
   }
 }
 return {play,curve,responses};
})();
