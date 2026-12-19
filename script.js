(()=>{'use strict';
const $=s=>document.querySelector(s),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- Procedural End textures ---- */
let sd=11;const R=()=>(sd=sd*16807%2147483647)/2147483647;
const jit=(b,v)=>'rgb('+b.map(k=>Math.max(0,Math.min(255,k+Math.round((R()-.5)*v)))).join()+')';
const mk=f=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');for(let j=0;j<16;j++)for(let i=0;i<16;i++){x.fillStyle=f(i,j);x.fillRect(i,j,1,1)}return c};
const TX={
 end:mk(()=>R()<.14?jit([190,185,120],20):jit([226,222,160],26)),
 purpur:mk((i,j)=>(i%8==0||j%8==0)?'#6a3d7a':jit([172,128,172],20)),
 void:mk(()=>R()<.16?jit([220,90,255],60):jit([42,12,72],30)),
 egg:mk(()=>R()<.2?jit([190,70,240],50):jit([12,6,20],14)),
 obs:mk(()=>jit([26,14,44],22))
};

/* ---- Loader (waits for the hero image) ---- */
{const far=$('.far');let ok=far.complete&&far.naturalWidth>0,p=0;far.addEventListener('load',()=>ok=true);far.addEventListener('error',()=>ok=true);
const m=['در حال ساخت دنیا...','روشن کردن مشعل‌ها...','باز کردن دروازه‌ها...'];
const t=setInterval(()=>{p=Math.min(ok?100:88,p+10+Math.random()*12);$('#xp').style.width=p+'%';$('#lt').textContent=m[Math.min(2,p/34|0)];if(p>=100){clearInterval(t);setTimeout(()=>$('#loader').classList.add('done'),300)}},200)}

/* ---- Hero: camera parallax (pointer / tilt / scroll) + embers ---- */
{const hero=$('#home'),c=$('#fx'),x=c.getContext('2d');let W,H,P=[],vis=true,tx=0,ty=0,cx=0,cy=0,sy=0;
const mkp=init=>{const g=R()<.6;return{x:R()*W,y:init?R()*H:H+10,s:1+R()*2.6,v:.25+R()*.8,d:R()*6,c:g?'255,190,80':'190,110,255',a:.35+R()*.6}};
const size=()=>{W=c.width=hero.clientWidth;H=c.height=hero.clientHeight;P=Array.from({length:Math.max(40,Math.min(110,W*H/16000|0))},()=>mkp(1))};
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1});
addEventListener('deviceorientation',e=>{if(e.gamma==null)return;tx=Math.max(-1,Math.min(1,e.gamma/25));ty=Math.max(-1,Math.min(1,(e.beta-45)/25))});
addEventListener('scroll',()=>{sy=Math.min(scrollY,innerHeight)},{passive:true});
new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(hero);
const draw=t=>{if(vis){cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;const st=hero.style;st.setProperty('--px',cx.toFixed(3));st.setProperty('--py',cy.toFixed(3));st.setProperty('--sy',sy);
 x.clearRect(0,0,W,H);P.forEach(q=>{q.y-=q.v;q.x+=Math.sin(t/1200+q.d)*.4;if(q.y<-10)Object.assign(q,mkp(0));const a=q.a*(.55+.45*Math.sin(t/300+q.d));
  x.fillStyle='rgba('+q.c+','+a*.22+')';x.fillRect(q.x-q.s,q.y-q.s,q.s*3,q.s*3);x.fillStyle='rgba('+q.c+','+a+')';x.fillRect(q.x,q.y,q.s,q.s)})}
 if(!RM)requestAnimationFrame(draw)};
size();requestAnimationFrame(draw);addEventListener('resize',size)}

/* ---- Nav, Telegram, music ---- */
const mn=$('#menu'),bg=$('#bg'),setM=o=>{mn.classList.toggle('open',o);bg.setAttribute('aria-expanded',o)};
bg.onclick=()=>setM(!mn.classList.contains('open'));mn.onclick=e=>{if(e.target.tagName=='A')setM(false)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)mn.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.hash=='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('main section[id]').forEach(s=>io.observe(s));
document.querySelectorAll('[data-tg]').forEach(a=>a.href='https://t.me/'+a.dataset.tg+'?text='+encodeURIComponent(a.dataset.msg));
$('#yr').textContent=new Date().getFullYear();
let au=null;$('#mus').onclick=function(){const on=this.getAttribute('aria-pressed')!='true';
 if(on&&!au){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ac=new AC(),m=ac.createGain(),lp=ac.createBiquadFilter();lp.frequency.value=800;m.gain.value=.3;lp.connect(m);m.connect(ac.destination);
  [[261.6,0],[329.6,4],[392,-4],[523.3,0]].forEach(([f,d],i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f/2;o.detune.value=d;g.gain.value=.12;o.connect(g);g.connect(lp);o.start()});
  const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=.1;lg.gain.value=300;l.connect(lg);lg.connect(lp.frequency);l.start();au=ac}
 if(au)on?au.resume():au.suspend();this.setAttribute('aria-pressed',on)};

/* ---- Parkour game ---- */
const T=30,VW=640,VH=360,PW=20,PH=28;
const L=[
 {n:'جزیره اند',s:[1,8],p:[[0,8,6],[8,8,3],[13,7,3],[18,6,3],[23,7,2],[27,6,2],[31,5,3],[36,6,4]],m:[],c:[[19,6]],g:[38,6]},
 {n:'پل‌های متحرک',s:[1,8],p:[[0,8,4],[10,8,3],[19,7,3],[28,6,3],[37,5,4]],m:[[5,8,2,3,0],[14,8,2,3,0],[23,7,2,3,0],[32,6,2,3,0]],c:[[20,7],[29,6]],g:[40,5]},
 {n:'برج‌های ابسیدین',s:[1,8],p:[[0,8,3],[6,8,1],[10,7,1],[14,6,1],[18,5,2],[22,5,1],[26,6,1],[30,7,1],[34,6,1],[36,6,2],[42,5,1],[46,4,3]],m:[[39,3,2,0,3]],c:[[18,5],[30,7]],g:[47,4]}];
const TIER=n=>n<=5?'آسان':n<=12?'متوسط':n<=19?'سخت':n<=24?'خیلی سخت':'جهنمی';
const cache={};
function LV(i){return i<L.length?L[i]:cache[i]||(cache[i]=gen(i+1))}
function gen(n){let s=n*7919+13;const r=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const d=(n-1)/29,mg=n<25?Math.max(.75,1.3-d*1.2):1.3-d*1.2,LR={'-3':4.9,'-2':4.7,'-1':4.4,'0':4.1,'1':3.7,'2':3.25,'3':2.36},hard=n>=25,sp=Math.round(60-d*38),
 cpE=n<13?5:n<20?6:n<25?7:n<28?9:13,N=10+Math.round(n*.8),wm=n<12?2:n<20?1.5:1,
 p=[[0,8,4]],m=[],c=[];let x=4,y=8,last=0;
 for(let k=1;k<=N;k++){
  const prev=last;last=0;
  const w=Math.max(1,Math.round(4-d*3.4+r()*1.4-.4)),ay=n<20?2:3;
  const kind=k>2&&!prev&&n>=5?(r()<d*.4+.05?'m':(n>=10&&y+ay<=9&&r()<d*.25?'v':'')):'';
  if(kind=='m'){const G=Math.round((5+r()*2+d*1.5)*2)/2;m.push([x,y,wm,G-wm,0,sp,r()*6]);x+=G;p.push([x,y,w]);x+=w;last=1;continue}
  if(kind=='v'){const gm=Math.round(Math.min(LR[0]-mg,2.6)*2)/2,g2=ay==2?(hard?3:2.2):(hard?2.5:1.5);
   m.push([x+gm,y,wm,0,ay,sp,r()*6]);x+=gm+wm+g2;p.push([x,y,w]);x+=w;last=1;continue}
  let rise=Math.round((r()-.5)*(n<8?2:n<20?3.4:hard?5.4:4.2));rise=Math.max(-3,Math.min(hard?3:2,rise));
  const ny=Math.max(3,Math.min(8,y-rise));rise=y-ny;
  let g=Math.round((1+r()*Math.max(0,LR[rise]-mg-1))*2)/2;
  if(hard&&r()<.15+.1*(n-25))g=Math.round((LR[rise]+.2+(n-25)*.12+r()*.4)*2)/2;
  x+=g;y=ny;p.push([x,y,w]);if(k%cpE==0)c.push([x+(w>1?.5:0),y]);x+=w}
 x+=2;p.push([x,y,4]);
 return{n:TIER(n),s:[1,8],p,m,c,g:[x+2,y]}}
const lgr=$('#lgrid');
function grid(){const u=unl();lgr.innerHTML=Array.from({length:30},(_,i)=>'<button type="button" data-l="'+i+'" class="'+(i==lv?'on ':'')+(gb(i)?'done ':'')+(i>=u?'lock':'')+'"'+(i>=u?' disabled':'')+' aria-label="مرحله '+(i+1)+(i>=u?' (قفل)':'')+'">'+(i>=u?'🔒':i+1)+'</button>').join('');
 $('#lvn').textContent='مرحله '+(lv+1)+' از 30 · '+TIER(lv+1);$('#lvs [data-n="1"]').disabled=lv<=0;$('#lvs [data-n="-1"]').disabled=lv+1>=u}
const cv=$('#g'),cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
let lv=0,P,rects,ms,cps,end,spawn,gl,run,won,t0,tm,falls,fr=0,K={l:0,r:0,j:0};
const PK='winner_players',CK='winner_current',key=n=>n.toLowerCase();
let DB={},me='';try{DB=JSON.parse(localStorage.getItem(PK)||'{}');me=localStorage.getItem(CK)||''}catch(e){}
const cur=()=>me&&DB[me]?DB[me]:null,unl=()=>cur()?cur().unlocked:1,gb=i=>{const p=cur();return p&&p.best[i]||0};
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tf=ms=>{const t=ms/1000;return Math.floor(t/60)+':'+(t%60).toFixed(1).padStart(4,'0')};
function saveP(){try{localStorage.setItem(PK,JSON.stringify(DB));localStorage.setItem(CK,me)}catch(e){}board();plrUI()}
function plrUI(){const p=cur(),el=$('#plr');if(!el)return;
 el.innerHTML=p?'<span>بازیکن: <b>'+esc(p.name)+'</b> · مرحله‌های بازشده: <b>'+p.unlocked+'</b> از 30</span><button type="button" class="btn gh" id="pchg">تغییر بازیکن</button>':'<span>برای بازی کردن اول اسمت را وارد کن.</span>';
 const b=$('#pchg');if(b)b.onclick=()=>{me='';saveP();load(0)}}
function regForm(){show('<form id="pf" novalidate class="pform"><h3>اسم بازیکن</h3><p>برای ثبت رکورد و حضور در جدول رتبه‌بندی، اسمت را وارد کن.</p><input name="n" class="pin" maxlength="16" autocomplete="off" placeholder="مثلاً Steve یا علی"><small class="err" id="pe"></small><button class="btn pri" type="submit">ورود به بازی</button></form>');
 const f=ov.querySelector('#pf');f.onsubmit=e=>{e.preventDefault();const v=f.n.value.trim();
  if(!/^[A-Za-z0-9_\u0600-\u06FF ]{2,16}$/.test(v)){ov.querySelector('#pe').textContent='اسم باید ۲ تا ۱۶ حرف (فارسی، انگلیسی، عدد یا _) باشد.';return}
  const k=key(v);if(!DB[k])DB[k]={name:v,unlocked:1,best:{}};me=k;saveP();load(Math.min(29,DB[k].unlocked-1))}}
const CR='<svg class="pcrown" viewBox="0 0 32 24" aria-hidden="true"><path d="M2 20 0 6l8 6 8-10 8 10 8-6-2 14z" fill="currentColor"/><rect x="2" y="21" width="28" height="3" fill="currentColor"/></svg>';
function board(){const el=$('#board');if(!el)return;
 const a=Object.values(DB).map(p=>{const ks=Object.keys(p.best);return{n:p.name,me:key(p.name)==me,c:ks.length,t:ks.reduce((s,k)=>s+p.best[k],0)}}).sort((x,y)=>y.c-x.c||x.t-y.t).slice(0,10);
 const pd=(p,r)=>p?'<div class="pd r'+r+(p.me?' me':'')+'">'+(r==1?CR:'')+'<div class="av">'+r+'</div><b>'+esc(p.n)+'</b><span>'+p.c+' مرحله</span><small>'+(p.c?tf(p.t):'-')+'</small></div>':'<div class="pd empty"></div>';
 el.innerHTML='<h3>جدول رتبه‌بندی</h3><p class="note">رتبه بر اساس تعداد مرحله‌های تمام‌شده و بعد مجموع بهترین زمان‌هاست. این جدول فقط روی همین دستگاه ذخیره می‌شود.</p>'+
 (a.length?'<div class="podium">'+pd(a[1],2)+pd(a[0],1)+pd(a[2],3)+'</div>'+(a.length>3?'<ol class="rest">'+a.slice(3).map(p=>'<li'+(p.me?' class="me"':'')+'><b>'+esc(p.n)+'</b><span>'+p.c+' مرحله</span><em>'+(p.c?tf(p.t):'-')+'</em></li>').join('')+'</ol>':''):'<p class="note">هنوز بازیکنی ثبت نشده. اولین نفر باش!</p>')}
const ff=v=>(v/1000).toFixed(2)+'s';
const ov=$('#ov');
function show(h){ov.innerHTML=h;ov.hidden=!h}
function load(i){i=Math.max(0,Math.min(i,unl()-1));lv=i;const d=LV(i);fr=0;
 rects=d.p.map(p=>({x:p[0]*T,y:p[1]*T,w:p[2]*T,h:T}));
 ms=d.m.map(m=>({x0:m[0]*T,y0:m[1]*T,w:m[2]*T,h:T,ax:m[3]*T,ay:m[4]*T,x:m[0]*T,y:m[1]*T,dx:0,dy:0,mv:1,sp:m[5]||55,ph:m[6]||0}));
 cps=d.c.map(c=>({x:c[0]*T,y:c[1]*T,on:0}));gl={x:d.g[0]*T,y:(d.g[1]-1)*T};
 end=Math.max(...d.p.map(p=>(p[0]+p[2])*T))+4*T;spawn=[d.s[0]*T+5,d.s[1]*T-PH];
 P={x:spawn[0],y:spawn[1],vx:0,vy:0,g:0,pl:null};run=0;won=0;falls=0;tm=0;
 grid();
 $('#hB').textContent='★'+(gb(i)?ff(gb(i)):'-');
 if(!cur()){regForm();return}
 show('<h3>مرحله '+(i+1)+' · '+TIER(i+1)+'</h3><p>رکورد: '+(gb(i)?ff(gb(i)):'ثبت نشده')+'</p><button class="btn pri" data-a="go">شروع بازی</button>')}
$('#lvs').innerHTML='<button type="button" data-n="1" aria-label="مرحله قبل">▶</button><b id="lvn"></b><button type="button" data-n="-1" aria-label="مرحله بعد">◀</button><button type="button" id="lvg" aria-expanded="false">مراحل</button>';
$('#lvs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='lvg'){const o=lgr.hidden;lgr.hidden=!o;b.setAttribute('aria-expanded',String(o));return}if(b.dataset.n)load(lv-+b.dataset.n)};
lgr.onclick=e=>{const b=e.target.closest('[data-l]');if(b)load(+b.dataset.l)};
ov.onclick=e=>{const a=e.target.dataset.a;if(a=='go'){run=1;t0=performance.now();show('')}else if(a=='next')load(lv+1);else if(a=='again')load(lv)};
const hit=(a,b)=>a.x<b.x+b.w&&a.x+PW>b.x&&a.y<b.y+b.h&&a.y+PH>b.y;
function step(){fr++;
 ms.forEach(m=>{const s=.5+.5*Math.sin(fr/m.sp+m.ph),nx=m.x0+m.ax*s,ny=m.y0+m.ay*s;m.dx=nx-m.x;m.dy=ny-m.y;m.x=nx;m.y=ny});
 const all=rects.concat(ms);
 if(P.pl){P.x+=P.pl.dx;P.y+=P.pl.dy}
 P.vx=(K.r-K.l)*3.2;if(K.j&&P.g)P.vy=-9.6;P.vy=Math.min(12,P.vy+.5);
 P.x+=P.vx;for(const r of all)if(hit(P,r)){if(P.vx>0)P.x=r.x-PW;else if(P.vx<0)P.x=r.x+r.w;else P.x=P.x+PW/2<r.x+r.w/2?r.x-PW:r.x+r.w}
 P.y+=P.vy;P.g=0;P.pl=null;
 for(const r of all)if(hit(P,r)){if(P.y+PH/2<r.y+r.h/2){P.y=r.y-PH;P.vy=0;P.g=1;P.pl=r.mv?r:null}else{P.y=r.y+r.h;P.vy=Math.max(0,P.vy)}}
 P.x=Math.max(0,P.x);
 cps.forEach(c=>{if(!c.on&&Math.abs(P.x+PW/2-c.x-T/2)<T&&Math.abs(P.y+PH-c.y)<6){c.on=1;spawn=[c.x+5,c.y-PH]}});
 if(P.y>VH-30){falls++;P.x=spawn[0];P.y=spawn[1];P.vx=P.vy=0;P.pl=null}
 if(hit(P,{x:gl.x,y:gl.y,w:T,h:T})){won=1;run=0;tm=performance.now()-t0;const b=gb(lv),nr=!b||tm<b;
  const pp=cur();if(pp){if(nr)pp.best[lv]=Math.round(tm);pp.unlocked=Math.max(pp.unlocked,Math.min(30,lv+2));saveP()}
  $('#hB').textContent='★'+ff(nr?tm:b);grid();
  show('<h3>تخم اژدها مال توست! 🥚</h3><p>زمان: '+ff(tm)+' | سقوط: '+falls+'</p>'+(nr?'<p style="color:#ffff55">رکورد جدید!</p>':'')+(lv<29?'<button class="btn pri" data-a="next">مرحله بعد</button>':'')+'<button class="btn gh" data-a="again">تلاش دوباره</button>')}}
function draw(){const cam=Math.max(0,Math.min(P.x-VW*.4,end-VW));
 const g=cx.createLinearGradient(0,0,0,VH);g.addColorStop(0,'#1b0b3d');g.addColorStop(.6,'#6a2c7a');g.addColorStop(1,'#ff9a4d');cx.fillStyle=g;cx.fillRect(0,0,VW,VH);
 cx.fillStyle='#fff';for(let i=0;i<40;i++){const x=((i*97-cam*.2)%VW+VW)%VW,y=(i*53)%260;cx.globalAlpha=.4+.4*Math.sin(fr/20+i);cx.fillRect(x,y,2,2)}cx.globalAlpha=1;
 for(let x=-(cam%T|0)-T;x<VW;x+=T)cx.drawImage(TX.void,x,VH-26,T,26);
 rects.concat(ms).forEach(r=>{for(let k=0;k<r.w/T;k++)cx.drawImage(r.mv?TX.purpur:TX.end,Math.round(r.x+k*T-cam),Math.round(r.y),T,T)});
 cps.forEach(c=>{const x=c.x-cam;cx.fillStyle='#ddd';cx.fillRect(x+13,c.y-14,4,14);cx.fillStyle=c.on?'#e040fb':'#5a4a6a';cx.fillRect(x+12,c.y-20,6,6)});
 const gx=gl.x-cam;cx.fillStyle='rgba(224,64,251,'+(.2+.15*Math.sin(fr/12))+')';cx.fillRect(gx-4,gl.y-4,T+8,T+8);cx.drawImage(TX.egg,gx,gl.y,T,T);
 const x=Math.round(P.x-cam),y=Math.round(P.y),f=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+a,y+b,w,h)};
 f(4,0,12,10,'#c58c5a');f(4,0,12,4,'#4a2f1a');f(6,5,3,2,'#fff');f(11,5,3,2,'#fff');f(7,5,2,2,'#3a2aa0');f(12,5,2,2,'#3a2aa0');
 f(4,10,12,10,'#2fb7b7');f(0,10,4,10,'#c58c5a');f(16,10,4,10,'#c58c5a');f(0,10,4,4,'#2fb7b7');f(16,10,4,4,'#2fb7b7');f(4,20,6,8,'#3a3aa0');f(10,20,6,8,'#3a3aa0');
 $('#hT').textContent=ff(run?performance.now()-t0:won?tm:0);$('#hF').textContent='☠'+falls}
plrUI();board();load(Math.min(29,unl()-1));
let last=0,acc=0;(function loop(n){acc+=Math.min(50,n-last);last=n;while(acc>=16.67){if(run)step();else fr++;acc-=16.67}draw();requestAnimationFrame(loop)})(0);
const kmap={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'j',KeyW:'j',Space:'j'};
addEventListener('keydown',e=>{const k=kmap[e.code];if(k&&run){K[k]=1;e.preventDefault()}});
addEventListener('keyup',e=>{const k=kmap[e.code];if(k)K[k]=0});
document.querySelectorAll('.pad [data-k]').forEach(b=>{const k=b.dataset.k,on=e=>{e.preventDefault();K[k]=1},off=()=>K[k]=0;
 b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(v=>b.addEventListener(v,off));b.addEventListener('contextmenu',e=>e.preventDefault())});
})();

/* ---- bubble-pop click sound ---- */
(()=>{let AC;const pop=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
 o.type='sine';o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(1100,t+.06);o.frequency.exponentialRampToValueAtTime(260,t+.17);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.4,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.19);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.21)}catch(e){}};
 document.addEventListener('click',e=>{if(e.target.closest('.menu a,.btn,.pil,.ib,.lgrid button,.lvs button,.opt,.credit'))pop()})})();
