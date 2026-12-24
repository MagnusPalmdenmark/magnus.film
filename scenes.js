// The big scenes of the front page. Each one is a tall section whose page stays on screen, and the scroll moves the camera.
// Every scene has size(), which measures once, and show(p, enter): p runs from 0 to 1 through the scene, enter from 1 to 0 as it comes into view.
const PAPER='#f4f5ef',INK='#0d0e0c';
function bigScenes({clamp,ease,place,BAR,ask,signal,moving}){
  const $=s=>document.querySelector(s),mix=(a,b,t)=>a+(b-a)*t,part=(p,a,b)=>clamp((p-a)/(b-a)),soft=(p,a,b)=>ease(part(p,a,b)),px=v=>v.toFixed(1)+'px';
  const scenes=[];
  const scene=(name,make)=>{const e=$('.'+name);if(!e)return;
    // When the movement stops for good, everything goes back to how the page was written.
    const before=[...e.querySelectorAll('*')].map(x=>[x,x.getAttribute('style'),x.id]);signal.addEventListener('abort',()=>{for(const [x,style,id] of before){style===null?x.removeAttribute('style'):x.setAttribute('style',style);x.id=id;if(!id)x.removeAttribute('id');for(const k of ['hid','was','fog','tinted','gone'])delete x[k]}});
    const page=e.querySelector('.page'),s=Object.assign(make(e,page),{e,page}),size=s.size;s.self=s;
    s.size=()=>{s.top=place(e);s.height=e.offsetHeight;s.W=page.clientWidth;s.H=page.clientHeight;s.len=s.height-s.H;size?.(s.W,s.H);s.last=null};
    s.draw=y=>{const d=y+BAR-s.top,p=clamp(d/s.len),enter=clamp(-d/s.H),near=d>-s.H*1.6&&d<s.height;if(!near&&s.last===p+enter)return;s.last=p+enter;s.show(p,enter)};
    if('IntersectionObserver' in window)for(const i of e.querySelectorAll('img'))i.decoding='async';scenes.push(s)};
  // An element seen by the camera: size s around the middle of the page, and how clearly it is seen.
  const put=(e,x,y,s,o)=>{if(o<=.01){if(e.hid!==1){e.style.visibility='hidden';e.hid=1}return}if(e.hid!==0){e.style.visibility='visible';e.hid=0}e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;const q=Math.round(o*50)/50;if(q!==e.was){e.style.opacity=q;e.was=q}};
  const canvas=e=>{const c=e.querySelector('canvas'),g=c.getContext('2d');return{c,g,fit(W,H){const r=Math.min(2,devicePixelRatio||1),w=Math.round(W*r),h=Math.round(H*r);if(c.width!==w||c.height!==h){c.width=w;c.height=h}this.r=r}}};
  const shapes={};for(const c in LETTERS)shapes[c]=new Path2D(LETTERS[c][1]);
  const wide=t=>[...t].reduce((n,c)=>n+(LETTERS[c]?.[0]??240),0)/1000;
  // Draws a word with its left end at x and its foot at y.
  const word=(g,r,t,x,y,size)=>{for(const c of t){if(LETTERS[c]){const k=size/1000*r;g.setTransform(k,0,0,k,x*r,y*r);g.fill(shapes[c])}x+=size*(LETTERS[c]?.[0]??240)/1000}};
  const tint=(v,t)=>{const c=t>.99?1:Math.round(t*25)/25;if(v.tinted!==c){v.tinted=c;v.style.filter=c===1?'none':`grayscale(${1-c})`}};
  const golden=n=>n*2.39996;

  // 1. The opening: pictures fly past, three stay, the sentence comes together. Then the camera moves on, along a road of years, and stops at the CV.
  scene('opening',(e,page)=>{
    const lines=[...e.querySelectorAll('.first .line')],first=e.querySelector('.first'),stay=[...first.querySelectorAll('.ph')],fly=[...e.querySelectorAll('.fly>img')],idle=[...e.querySelectorAll('.idle>img')],posts=[...e.querySelectorAll('.post')],stops=[...e.querySelectorAll('.stop')],sheet=e.querySelector('.sheet-cv'),rows=[...sheet.querySelectorAll('li')],photo=sheet.querySelector('.ph'),year=sheet.querySelector('.year'),rest=[...sheet.querySelectorAll('.label:not(li *)')],mark=e.querySelector('.mark'),art=canvas(e);
    const START=2007,END=new Date().getFullYear(),at=stops.map(s=>+s.dataset.year),A=.2,B=.8;year.textContent=END;
    fly.forEach((f,n)=>f.style.setProperty('--w',[46,38,42,34][n%4]));
    stay.forEach(x=>x.classList.add('in'));e.querySelector('.cv').removeAttribute('id');mark.id='cv'; // a link to the CV goes to where the list is complete
    const N=fly.length;let clock=0,W,H,intro=1,end={},big,spots=[];
    const s={
      size(w,h){W=w;H=h;art.fit(W,H);mark.style.top=px(s.self.len*.985);
        spots=stay.map(x=>[x.offsetLeft+x.offsetWidth/2-W/2,x.offsetTop+x.offsetHeight/2-H/2]);
        const f=parseFloat(getComputedStyle(year).fontSize);end={f,x:year.offsetLeft,y:year.offsetTop+year.offsetHeight/2+f*.36};big=Math.min(W*.92/wide('2020'),H*(W<760?.3:.34)/.725)},
      show(p){
        const o=part(p,0,A),cam=-7*(1-intro)**3+o**1.4*9,see=d=>d<=-.92?0:clamp((d+.9)/.3)*clamp((8-d)/3);
        first.style.visibility=p<A?'visible':'hidden';if(p>=A&&!s.past)for(const x of [...stay,...fly,...idle])put(x,0,0,1,0);s.past=p>=A;
        if(p<A){
          stay.forEach((x,n)=>{const d=[.35,0,.18][n]*(cam?1:0)*Math.min(1,Math.abs(cam))-cam,k=1/Math.max(.08,1+d);put(x,spots[n][0]*(k-1),spots[n][1]*(k-1),k,see(d))});
          const t=-cam*.55,k=1/Math.max(.1,1+t);lines.forEach((l,n)=>{const q=clamp((t+.75)/.45)*clamp((2.4-t)/1.6),v=Math.round(q*50)/50;l.style.transform=t?`translate3d(${px((n%2?1:-1)*Math.abs(t)*W*.16)},${px((n-2.5)*(k-1)*l.offsetHeight*.8)},0) scale(${k.toFixed(4)})`:'none';if(l.was!==v){l.style.opacity=v;l.was=v}});
          fly.forEach((f,n)=>{const back=cam<0,d=(back?-(1.1+n*5.8/N):1+n*7.6/N)-cam,k=1/Math.max(.08,1+d),a=golden(n+(back?0:4)),R=mix(.5,.8,(n%3)/2);put(f,Math.cos(a)*W*R*k,Math.sin(a)*H*R*.8*k,k,see(d)*(back?1:clamp(o*7)))});
          // While the page stands still, pictures keep flying past below the sentence.
          const show=intro<1?0:clamp(1-o*9);idle.forEach((f,n)=>{const m=idle.length,u=(clock/9+n/3)%(m/3),d=1.9*(1-u)-.86*u,k=1/(1+d),a=[2.75,.4,1.6][n%3];put(f,-W*.06+Math.cos(a)*W*.5*(k-.3),H*(W<760?.2:.37)+Math.sin(a)*H*.2*(k-.3),k*.72,u>=1?0:show*clamp(u*4)*clamp((1-u)*7)*clamp(clock/1.5))});
        }
        // The road of years. The camera slows down at each year that has a line in the CV.
        const q=part(p,A+.015,B),n=at.length,i=Math.min(n-1,Math.floor(q*n)),here=soft(q*n-i,.5,1),next=i+1<n?at[i+1]:at[i]+.0,c=mix(at[i],next,here),settle=soft(p,B,.93),come=part(p,A-.045,A+.045),from=mix(c-3.2*(1-ease(come)),END,ease(part(p,B-.02,B+.08)));
        const {g,r}=art;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,art.c.width,art.c.height);
        const show=p>A-.045,phone=W<760,Y=(d,s)=>H*(phone?.1+.33*s:.08+.42*s),S=d=>(phone?2.35:2.7)**-d;
        if(show){g.fillStyle=INK;for(let y=Math.min(END,Math.floor(from+6));y>=Math.max(START,Math.ceil(from-.6));y--){const d=y-from;let s=S(d),o=d<0?clamp(1+d/.55):mix(1,.3,clamp(d/.5))*clamp((6-d)/3),f=big*s,x=W/2-wide(''+y)*f/2,b=Y(d,s)+f*.3625;
            if(settle){if(y!==END)o*=1-clamp(settle*3);else{f=mix(f,end.f,settle);x=mix(x,end.x,settle);b=mix(b,end.y,settle)}}
            if(o>.01){g.globalAlpha=o;word(g,r,''+y,x,b,f)}}g.globalAlpha=1}
        posts.forEach((x,n)=>{const y=START+1.5+n*(END-START-2)/posts.length,d=y-from,s=S(d);put(x,(n%2?1:-1)*W*.52*s,H*(.1+.12*s),s,show&&!settle?clamp((d+.95)/.35)*clamp((4-d)/2):0)});
        const stop=p>A-.01&&p<B+.005?at.reduce((b,v,k)=>Math.abs(v-c)<Math.abs(at[b]-c)?k:b,0):-1;if(stop!==s.stop){s.stop=stop;stops.forEach((x,k)=>{x.classList.toggle('on',k===stop);x.classList.toggle('gone',stop<0?p>B:k<stop)})}
        // The CV itself: the lines come in one after another, from both sides.
        const cv=p>B;if(cv!==s.cv){s.cv=cv;sheet.style.visibility=cv?'visible':'hidden'}
        if(cv){const m=rows.length;rows.forEach((l,k)=>{const t=1-(1-part(p,B+.03+k*.011,B+.1+k*.011))**3;l.style.transform=t<1?`translate3d(${px((k%2?1:-1)*(1-t)*W*1.05)},0,0)`:'none'});photo.style.clipPath=`inset(0 0 0 ${(100-soft(p,B+.06,B+.16)*100).toFixed(1)}%)`;for(const x of rest)x.style.opacity=soft(p,B+.08,B+.15).toFixed(2)}
      }};
    // The pictures below the sentence and beside the years load after the opening has started.
    const later=()=>{for(const i of e.querySelectorAll('img[data-src]')){i.src=i.dataset.src;delete i.dataset.src}};setTimeout(later,2600);
    // The pictures fly in once, when the page opens at the top.
    s.play=signal=>{if(scrollY>40||location.hash)return;intro=0;let t0;const pics=[...fly,...first.querySelectorAll('.ph img')],go=()=>{const f=t=>{if(signal.aborted)return;t0??=t;intro=clamp((t-t0)/2900);s.self.last=null;ask();if(intro<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
      Promise.race([Promise.all(pics.map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,900))]).then(go)};
    // The clock behind that movement. It stops when the opening is out of sight, or when someone pauses the movement.
    let then=0;const tick=t=>{if(signal.aborted)return;const step=Math.min(60,t-then)/1000;then=t;if(intro>=1&&moving()&&scrollY<(s.self.len||0)*A){clock+=step;s.self.last=null;ask()}requestAnimationFrame(tick)};requestAnimationFrame(tick);
    return s});

  // 2. A corridor of film pictures. The film at its end fills the screen and turns to color.
  scene('tunnel',(e,page)=>{
    const world=e.querySelector('.world'),walls=[...e.querySelectorAll('.wall')],end=e.querySelector('.end'),film=end.firstElementChild,ahead=e.querySelector('.ahead'),over=e.querySelector('.arrived'),says=[...over.querySelectorAll('.line>span')];let P,D,L,W,H;
    says.forEach((l,n)=>l.style.setProperty('--dir',n%2?1:-1));
    return{size(w,h){W=w;H=h;P=Math.max(W*.62,H*.55);D=Math.max(W*.62,H*.42);page.style.perspective=px(P);const rounds=Math.ceil(walls.length/8);L=rounds*D+D*.6;
        walls.forEach((x,n)=>{const side=n%4,row=(n>>2)%2,z=(n>>3)*D+row*D*.42+(side>1?D*.2:0)+D*.1,long=D*.86,a=x.style;x.z=z+long/2;x.was=null;
          // Pictures are laid out small and enlarged, so that a phone keeps small textures.
          const w0=side<2?long:Math.min(W*.43,D*.9),h0=side<2?Math.min(H*.42,long*.95):long*.8,k=2;a.width=px(w0/k);a.height=px(h0/k);const y=row?H*.54:H*.05,x0=row?W*.05:W-w0-W*.05;
          a.transform=side===0?`translate3d(0,${px(y)},${px(-z)}) rotateY(90deg) scale(${k})`:side===1?`translate3d(${px(W)},${px(H-y-h0)},${px(-z-long)}) rotateY(-90deg) scale(${k})`:side===2?`translate3d(${px(x0)},0,${px(-z-h0)}) rotateX(-90deg) translate3d(0,${px(-0)},0) scale(${k})`:`translate3d(${px(W-w0-x0)},${px(H)},${px(-z)}) rotateX(90deg) translate3d(0,${px(-0)},0) scale(${k})`;
        });end.style.transform=`translateZ(${px(-L)})`},
      show(p,enter){
        const t=part(p,0,.74),cam=L*(t<.5?t*(1-.12*(1-2*t)):t+(1-t)*.06*(2*t-1))-enter*D*.8,near=p<.75,far=soft(t,.09,.27),deep=D*mix(1.25,4.6,far);
        world.style.transform=t>=1?`translateZ(${px(L)})`:`translateZ(${px(cam)})`;
        if(near)for(const x of walls){const d=x.z-cam;if(d<D*7&&x.dataset.src){x.src=x.dataset.src;delete x.dataset.src}const o=d<-P-D*.4?0:clamp((deep-d)/(D*mix(.7,2.6,far))),q=Math.round(o*25)/25;if(q!==x.was){x.was=q;x.style.opacity=q;x.style.visibility=q?'visible':'hidden'}}else for(const x of walls)if(x.was){x.was=0;x.style.visibility='hidden'}
        const fog=clamp((L-cam<D*6?1:0)*(D*6-(L-cam))/(D*2));if(end.fog!==fog){end.fog=fog;end.style.opacity=fog.toFixed(2)}
        const k=1/Math.max(.12,1-t*5.2),o=clamp((.17-t)/.07);ahead.style.visibility=o?'visible':'hidden';ahead.style.opacity=o;ahead.style.transform=`scale(${k.toFixed(4)})`;ahead.style.setProperty('--in',(enter*40).toFixed(2));
        tint(film,soft(p,.74,.86));const v=soft(p,.76,.88);over.style.visibility=v>0?'visible':'hidden';over.style.opacity=v.toFixed(2);over.firstElementChild.style.setProperty('--in',((1-v)*50).toFixed(2));
      }}});

  // 3. Giant letters with a film inside them. 'ocean' goes in through a letter; 'finale' comes back out of one.
  for(const name of ['ocean','finale'])scene(name,(e,page)=>{
    const film=e.querySelector('video'),shade=e.querySelector('.shade'),over=e.querySelector('.arrived'),art=canvas(e),out=name==='finale';let W,H,rows,stem,most;
    over?.querySelectorAll('.line>span').forEach((l,n)=>l.style.setProperty('--dir',n%2?1:-1));
    // The widest solid part of a letter halfway up: this is where the camera goes through.
    const solid=c=>{const {g}=art;g.setTransform(1,0,0,1,0,0);let best=[0,0],from=null;for(let x=0;x<=LETTERS[c][0]+4;x+=4){const hit=g.isPointInPath(shapes[c],x,-330);if(hit&&from===null)from=x;if(!hit&&from!==null){if(x-from>best[1]-best[0])best=[from,x];from=null}}return best};
    return{size(w,h){W=w;H=h;art.fit(W,H);const phone=W<760,text=(phone?e.dataset.tall:e.dataset.wide).split('|'),room=W*(phone?.94:.95);
        let sizes=text.map(t=>room/wide(t));const tall=sizes.reduce((n,f)=>n+f*.8,0),fit=Math.min(1,H*.9/tall);sizes=sizes.map(f=>f*fit);let y=(H-tall*fit)/2;
        rows=text.map((t,n)=>{const f=sizes[n],r={t,f,x:(W-wide(t)*f)/2,y:y+f*.765};y+=f*.8;return r});
        let [a,b]=e.dataset.stem.split(' ').map(Number);if(!phone){const all=e.dataset.tall.split('|');b+=all.slice(0,a).join(' ').length+(a?1:0);a=0}
        const r=rows[a],[l,q]=solid(r.t[b]),f=r.f/1000;stem=[r.x+wide(r.t.slice(0,b))*r.f+(l+q)/2*f,r.y-330*f];most=Math.max(W/((q-l)*f),H/(560*f))*1.35},
      show(p,enter){
        const go=out?1-soft(p,.04,.78):part(p,.2,.72)**1.35,zoom=Math.exp(Math.log(most)*go),open=zoom>=most*.995,k=(1-1/zoom)**.8,{g,r,c}=art;
        if(c.gone!==open){c.gone=open;c.style.visibility=open?'hidden':'visible'}
        if(!open){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.fillStyle=PAPER;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-out';
          const tx=mix(stem[0],W/2,k),ty=mix(stem[1],H/2,k),aside=out?0:enter*W*.9+(1-soft(p,0,.12))*W*.12;rows.forEach((l,n)=>word(g,r,l.t,tx+(l.x-stem[0])*zoom+(n%2?1:-1)*aside,ty+(l.y-stem[1])*zoom,l.f*zoom))}
        const v=out?0:soft(p,.72,.84);tint(film,out?0:v);const dark=out?.4*(1-go):mix(.62,.3,v);if(shade.was!==dark){shade.was=dark;shade.style.opacity=dark.toFixed(2)}
        if(over){over.style.visibility=v?'visible':'hidden';over.style.opacity=v.toFixed(2);over.firstElementChild.style.setProperty('--in',((1-v)*50).toFixed(2))}
      }}});

  // 4. Behind the scenes: the pile bursts past the camera, and comes back as a wall.
  scene('burst',(e,page)=>{
    // Pictures are laid out at twice their size on the wall, so they stay sharp when they come close.
    const items=[...e.querySelectorAll('li')],text=e.querySelector('.say'),N=items.length;let W,H,cols,rows,w,h,pile;items.forEach((x,n)=>{x.style.zIndex=n%5===4?1:N+2-n});
    return{size(a,b){W=a;H=b;cols=W<760?Math.max(3,Math.round(Math.sqrt(N*W/H*1.45))):Math.ceil(N/3);rows=Math.ceil(N/cols);h=H/rows;w=W/cols;for(const [n,x] of items.entries()){const r=Math.floor(n/cols);x.span=r===rows-1?N-r*cols:cols;x.style.width=px(W/x.span*2);x.style.height=px(h*2)}pile=Math.min(W*.6/w,H*.5/h)},
      show(p,enter){
        items.forEach((x,n)=>{const at=n/N,out=soft(p,.05+at*.2,.3+at*.2),back=soft(p,.56+at*.18,.8+at*.18),w=W/x.span,a=golden(n)+.6,far=Math.hypot(W,H)*.78,cx=(W-w)/2,cy=(H-h)/2,gx=n%cols*w,gy=Math.floor(n/cols)*h,big=pile*mix(1,1.3,out);
          const r=out**1.15,ox=cx+Math.cos(a)*far*r*(W<H?.95:1.1),oy=cy+Math.sin(a)*far*r;put(x,mix(ox,gx,back)-w/2,mix(oy,gy,back)-h/2,mix(big,1.004,back)/2,out>=1&&back<=0?0:1)});
        const s=mix(.35,1,soft(p,.12,.36))*mix(1,.6,soft(p,.58,.74)),o=soft(p,.12,.26)*(1-soft(p,.62,.74));text.style.opacity=o.toFixed(2);text.style.transform=`scale(${s.toFixed(4)})`;
      }}});
  return scenes;
}
