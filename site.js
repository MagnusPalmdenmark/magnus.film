// Movement for every page. The pages are complete without it, and it starts by itself on every visit.
// Someone whose device asks for less motion gets a pause button in sight. It gives them the still page until they press play or close the tab.
let page,paused=false;try{paused=sessionStorage.getItem('movement')==='off'}catch{}
function start(broken){
  page?.abort();page=new AbortController();const {signal}=page,on=(t,e,f,o)=>t.addEventListener(e,f,{signal,...o}),end=f=>signal.addEventListener('abort',f);
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],root=document.documentElement,less=matchMedia('(prefers-reduced-motion:reduce)').matches,tall=innerHeight>1700&&innerHeight>innerWidth*2.6,calm=broken||tall||less&&paused;
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x),BAR=$('header').offsetHeight;
  root.classList.toggle('moves',!calm);root.classList.toggle('tall',tall);
  on(window,'resize',()=>{if((innerHeight>1700&&innerHeight>innerWidth*2.6)!==tall)start()});
  const wish=()=>{paused=!paused;try{sessionStorage.setItem('movement',paused?'off':'on')}catch{}scrollTo({top:0,behavior:'instant'});start()};
  $('.play-all')?.remove();if(less&&!broken&&!tall){const b=document.createElement('button');b.className='play-all label'+(calm?'':' quiet');b.textContent=calm?'Play movement':'Pause movement';document.body.append(b);on(b,'click',wish)}

  // The menu closes after a choice, or with Escape.
  const menu=$('header details');all('nav[aria-label=Main] a').forEach((a,n)=>a.style.setProperty('--n',n));
  on(menu,'click',e=>{if(e.target.closest('a'))menu.open=false});on(document,'keydown',e=>{if(e.key==='Escape')menu.open=false});
  on(menu,'toggle',()=>{menu.querySelector('summary').textContent=menu.open?'Close':'Menu'});

  // Clips play silently while they are on screen, until someone pauses all movement.
  const clips=all('video:not(.film)'),button=$('.motion'),seen=new Set();let moving=!calm,ask;
  const run=()=>{root.classList.toggle('still-all',!moving);button.textContent=moving?'Pause movement':'Start movement';clips.forEach(v=>{if(moving&&seen.has(v))v.play().catch(()=>{});else v.pause()})};
  const watch=new IntersectionObserver(es=>{for(const e of es)seen[e.isIntersecting?'add':'delete'](e.target);run()},{threshold:.05});
  // Their first picture loads a few screens ahead.
  const soon=new IntersectionObserver(es=>{for(const {isIntersecting,target:v} of es)if(isIntersecting){soon.unobserve(v);if(v.dataset.poster){v.poster=v.dataset.poster;delete v.dataset.poster}}},{rootMargin:'250% 0px'});clips.forEach(v=>soon.observe(v));end(()=>soon.disconnect());
  clips.forEach(v=>watch.observe(v));end(()=>watch.disconnect());on(button,'click',()=>{if(less&&!broken&&!tall)return wish();moving=!moving;run();ask?.()});run();

  // Photographs open from their edge, and the lines of a list rise, the first time they are seen.
  const arrive=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');arrive.unobserve(e.target)}},{rootMargin:'0px 0px -8% 0px'});
  const photos=all('.ph').filter(e=>!e.closest('.opening'));[...photos,...all('.list li')].forEach(e=>arrive.observe(e));end(()=>arrive.disconnect());

  // The pictures behind the capabilities change every second.
  const swap=$('.swap');if(swap&&!calm){let n=0;const t=setInterval(()=>{if(!moving||document.hidden)return;const p=swap.children;p[n].classList.remove('now');n=(n+1)%p.length;p[n].classList.add('now')},1000);swap.children[0].classList.add('now');end(()=>clearInterval(t))}

  // The large picture of a music video changes between frames of the film, like cuts, while it is on screen.
  const cuts=calm?[]:all('.cut').map(e=>({e,pics:[...e.children],n:0,near:false}));
  if(cuts.length){const eye=new IntersectionObserver(es=>{for(const x of es)cuts.find(c=>c.e===x.target).near=x.isIntersecting},{threshold:.2});end(()=>eye.disconnect());
    for(const c of cuts){eye.observe(c.e);c.e.classList.add('run');c.pics[0].classList.add('on');end(()=>{c.e.classList.remove('run');c.e.style.removeProperty('--o');c.pics.forEach(p=>p.classList.remove('on'))})}
    const t=setInterval(()=>{if(moving&&!document.hidden)for(const c of cuts)if(c.near&&c.pics.length>1){const m=(c.n+1)%c.pics.length,p=c.pics[m];p.loading='eager';if(!p.complete)continue;c.pics[c.n].classList.remove('on');p.classList.add('on');c.n=m}},1100);end(()=>clearInterval(t))}

  // The behind the scenes row moves along by itself until someone takes hold of it. A mouse can drag it.
  const reel=$('.reel');let grip=null;
  if(reel){on(reel,'pointerdown',e=>{if(e.pointerType==='mouse'&&!e.button){grip=[e.clientX,reel.scrollLeft];reel.setPointerCapture(e.pointerId);reel.classList.add('held')}});
    on(reel,'pointermove',e=>{if(grip)reel.scrollLeft=grip[1]+grip[0]-e.clientX});for(const n of ['pointerup','pointercancel'])on(reel,n,()=>{grip=null;reel.classList.remove('held')});
    if(!calm){let x=0,free=true,last=0,near=false;const eye=new IntersectionObserver(es=>{near=es.at(-1).isIntersecting});eye.observe(reel);end(()=>eye.disconnect());for(const n of ['pointerdown','touchstart','wheel','focus'])on(reel,n,()=>{free=false},{passive:true});
      const drift=t=>{if(signal.aborted||!free)return;if(moving&&near){x+=Math.min(50,t-last)*.05;reel.scrollLeft=x;if(x>reel.scrollWidth-reel.clientWidth)x=0}last=t;requestAnimationFrame(drift)};requestAnimationFrame(drift)}}
  if(calm)return;

  // Everything below follows the scroll. Places are measured once, so nothing has to be measured while the page moves.
  const place=e=>{let y=0;for(;e;e=e.offsetParent)y+=e.offsetTop;return y};
  const says=all('main>.sheet>.say,footer>.say').map(e=>({e,lines:[...e.querySelectorAll('.line>span')]})),grows=all('.grow').map(e=>({e,open:e.querySelector('.open'),focus:e.dataset.focus.split(' ').map(Number),says:[...e.querySelectorAll('.say')]}));
  const rolls=all('.roll'),rollBox=$('.rolls'),names=all('.index a'),still=$('.still img');
  for(const {lines} of says)lines.forEach((l,n)=>l.style.setProperty('--dir',n%2?1:-1));for(const g of grows)for(const s of g.says)s.querySelectorAll('.line>span').forEach((l,n)=>l.style.setProperty('--dir',n%2?1:-1));
  const drifting=photos.map(e=>({e,speed:parseFloat(e.style.getPropertyValue('--speed'))||0})).filter(p=>p.speed);let wide=[],rowH=1;
  let busy=false;ask=()=>{if(!busy){busy=true;requestAnimationFrame(draw)}},scenes=bigScenes({clamp,ease,place,BAR,ask,signal,moving:()=>moving});
  const measure=()=>{for(const s of [...says,...grows,...drifting,...cuts]){s.top=place(s.e);s.height=s.e.offsetHeight}
    for(const s of scenes)s.size();if(rollBox){rollBox.box=[place(rollBox),rollBox.offsetHeight];wide=rolls.map(e=>e.offsetWidth-innerWidth)}names.forEach(a=>{a.mid=place(a)+a.offsetHeight/2});ask()};
  // The camera of the big scenes follows the scroll with a little weight: more for a mouse wheel, hardly any for a finger.
  const weight=matchMedia('(pointer:coarse)').matches?.42:.17;let current,camera=scrollY;
  const film=()=>{const gap=scrollY-camera;camera=Math.abs(gap)<.4||Math.abs(gap)>innerHeight*1.5?scrollY:camera+gap*weight;for(const s of scenes)s.draw(camera);if(camera!==scrollY)ask()};
  const draw=()=>{
    busy=false;if(signal.aborted)return;const h=innerHeight,w=innerWidth,y=scrollY,view=h-BAR;
    for(const p of drifting){const d=p.top+p.height/2-y-h/2;if(Math.abs(d)<h)p.e.style.setProperty('--y',Math.round(d*p.speed*10)/10)}
    for(const c of cuts){const d=(y+h-c.top)/c.height;if(d>-.3&&d<3)c.e.style.setProperty('--o',(1-ease(clamp((d-.05)/.6))).toFixed(3))}
    for(const s of says){const d=(s.top+s.height/2-y)/h;if(d>-.6&&d<1.4){const away=d>.8?(d-.8)*95:d<.2?(d-.2)*34:0;s.e.style.setProperty('--in',away.toFixed(2))}}
    for(const g of grows){const d=y+BAR-g.top;if(d<-h||d>g.height)continue;
      const t=ease(clamp((d+view*.1)/(view*.95))),left=g.e.classList.contains('left'),fw=w<760?w*.56:w*.3,fh=Math.min(fw*1.2,view*.5),top=view*.03,o=1-t,set=(k,v)=>g.open.style.setProperty(k,(o*v).toFixed(1)+'px');
      set('--t',top);set('--b',view-top-fh);set(left?'--l':'--r',0);set(left?'--r':'--l',w-fw);
      const [fx,fy]=g.focus;set('--sx',(left?fw/2:w-fw/2)-w*fx);set('--sy',top+fh/2-view*fy);const come=clamp(-d/h)*46;for(const s of g.says)s.style.setProperty('--in',come.toFixed(2))}
    // The upper roll runs to the left and the lower one to the right.
    if(rollBox){const [top,height]=rollBox.box,d=y+BAR-top;if(d>-h&&d<height){const t=clamp((d+h*.7)/(height-view+h*.7));rolls.forEach((e,n)=>{e.style.transform=`translate3d(${(-wide[n]*(n?1-t:t)).toFixed(1)}px,0,0)`})}}
    if(names.length){const m=y+h*.5;if(m>names[0].mid-h&&m<names.at(-1).mid+h){let best=names[0];for(const a of names)if(Math.abs(a.mid-m)<Math.abs(best.mid-m))best=a;if(best!==current){current?.classList.remove('now');best.classList.add('now');current=best;still.setAttribute('src',best.dataset.still)}}}
    film();
  };
  on(window,'scroll',ask,{passive:true});on(window,'resize',measure);measure();for(const s of scenes)s.play?.(signal);draw();
  const grow=new ResizeObserver(measure);grow.observe(document.body);end(()=>grow.disconnect());document.fonts.ready.then(()=>signal.aborted||measure());
  // Someone who moves through the rolls with the keyboard sees the film the link belongs to.
  on(document,'focusin',e=>{const n=rolls.indexOf(e.target.closest?.('.roll'));if(n<0||!e.target.matches(':focus-visible'))return;const x=clamp((e.target.offsetLeft+e.target.offsetWidth/2-innerWidth/2)/wide[n]),t=n?1-x:x,[top,height]=rollBox.box,h=innerHeight;scrollTo({top:top-BAR+Math.max(0,t*(height-h+BAR+h*.7)-h*.7),behavior:'instant'})});
}
// If a scene cannot run in this browser, the still page takes over.
const first=start;start=()=>{try{first()}catch(e){console.error(e);first(true)}};
start();
