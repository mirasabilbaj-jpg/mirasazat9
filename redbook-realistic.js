/* Self-contained page-turn renderer. No CDN or third-party dependencies. */
const RedBookMotion = (() => {
  const el = (cls, parent) => { const n = document.createElement('div'); n.className=cls; if(parent)parent.append(n); return n; };
  const clone = n => { const c=n.cloneNode(true); c.removeAttribute('id'); c.removeAttribute('role');c.removeAttribute('tabindex'); c.removeAttribute('hidden'); c.setAttribute('aria-hidden','true'); c.inert=true; return c; };
  const rect = (n,root) => { const a=n.getBoundingClientRect(),b=root.getBoundingClientRect();return {x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}; };
  const setBox=(n,r)=>Object.assign(n.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
  const frame = (duration, draw, cleanup) => new Promise(resolve => {
    let start, done=false;
    const finish=()=>{if(done)return;done=true;cleanup();resolve();};
    const tick=now=>{if(done)return;start??=now;const t=Math.min(1,(now-start)/duration);try{draw(t);}catch(e){console.error(e);finish();return;}if(t<1)requestAnimationFrame(tick);else finish();};
    requestAnimationFrame(tick);
  });
  const easing=t=>t*t*(3-2*t);
  const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile=()=>matchMedia('(max-width:720px)').matches;
  function shadow(shell,r,dir){
    const n=el('rb-cast',shell);setBox(n,r);
    if(dir<0)n.style.background='linear-gradient(270deg,#2d0e1b70,#7e4a2638 42%,transparent)';
    return n;
  }
  // The physical leaf is a chain of 20 narrow strips. Each strip has independent
  // front/back content and its own tangent and lighting; integration keeps adjacent
  // strips joined throughout the curl instead of rotating an entire flat card.
  function turn(shell,spread,left,right,oldLeft,oldRight,newLeft,newRight,forward,previousHeight){
    if(!motion())return Promise.resolve();
    const compact=mobile();
    const stage=el('rb-turn-stage',shell);stage.setAttribute('aria-hidden','true');stage.inert=true;
    const r=rect(compact?left:(forward?right:left),shell), w=r.w,h=compact?Math.max(r.h,previousHeight||0):r.h,dir=forward?1:-1,hinge=forward?r.x:r.x+w;
    const N=compact?16:22,dx=w/N, strips=[];
    const sourceFront=compact?oldLeft:(forward?oldRight:oldLeft), sourceBack=compact?newLeft:(forward?newLeft:newRight);
    for(let k=0;k<N;k++){
      const strip=el('rb-paper-strip',stage);
      Object.assign(strip.style,{width:(dx+.65)+'px',height:h+'px',top:r.y+'px'});
      const front=el('rb-paper-face',strip),back=el('rb-paper-face rb-paper-back',strip);
      const f=clone(sourceFront),b=clone(sourceBack);
      const startFront=forward?k*dx:w-(k+1)*dx;
      const startBack=forward?w-(k+1)*dx:k*dx;
      for(const [face,content,offset] of [[front,f,startFront],[back,b,startBack]]){
        content.style.width=w+'px';content.style.left=-offset+'px';content.style.height=h+'px';
        face.append(content);
      }
      strips.push({strip,front,back,fl:el('rb-paper-light',front),bl:el('rb-paper-light',back)});
    }
    const shR=shadow(shell,rect(compact?left:right,shell),1),shL=shadow(shell,rect(left,shell),-1);
    const draw=t=>{
      const p=easing(t), angle=(compact?Math.PI*.5:Math.PI)*p;
      const bend=Math.sin(Math.PI*p)*(compact?.88:.96);
      // Curvature is strongest as the free edge rises, and flattens at both ends.
      let x=0,z=0;
      for(let k=0;k<N;k++){
        const u=(k+.5)/N;
        const a=angle+bend*(2*u-1);
        const vx=Math.cos(a)*dx,vz=Math.sin(a)*dx;
        const startX=dir===1?x:x+vx,startZ=dir===1?z:z+vz;
        const s=strips[k];
        s.strip.style.transform='translate3d('+(hinge+dir*startX)+'px,0,'+(startZ+0.8)+'px) rotateY('+(-dir*a)+'rad)';
        // Explicitly hide the opposite face as well as using CSS back-face culling.
        // This prevents duplicate/mirrored text on GPUs that flatten nested 3D layers.
        const frontVisible=Math.cos(a)>=0;
        s.front.style.visibility=frontVisible?'visible':'hidden';
        s.back.style.visibility=frontVisible?'hidden':'visible';
        const wave=Math.sin(Math.PI*p), dark=Math.max(0,Math.sin(a))*.22*wave+.09*wave*(1-u);
        const highlight=Math.max(0,Math.cos(a-.5))*.14*wave;
        s.fl.style.background='rgba(70,37,13,'+dark+')';
        s.bl.style.background='rgba(255,248,218,'+highlight+')';
        x+=vx;z+=vz;
      }
      const cast=Math.sin(Math.PI*p);
      shR.style.opacity=String(cast*(1-p)*.85);shL.style.opacity=String(cast*p*.85);
      shR.style.transform='scaleX('+(0.38+.62*(1-p))+')';shL.style.transformOrigin='right center';shL.style.transform='scaleX('+(0.38+.62*p)+')';
    };
    draw(0);
    return frame(compact?850:1080,draw,()=>{stage.remove();shR.remove();shL.remove();});
  }
  function hardcover(shell,spread,left,right,cover,inside,opening,closedRect){
    if(!motion())return Promise.resolve();
    const c=closedRect;
    // Animate the physical board separately. Never slide or resize the printed
    // spread: its contents remain in their final position from the first frame.
    const cleanupSpread=()=>{
      spread.style.removeProperty('clip-path');
      spread.style.removeProperty('visibility');
      spread.style.removeProperty('transform');
      spread.style.removeProperty('opacity');
    };
    if(mobile()){
      const leaf=el('rb-mobile-leaf',shell);setBox(leaf,c);
      const copy=clone(cover);copy.style.width='100%';copy.style.height='100%';leaf.append(copy);
      leaf.inert=true;leaf.setAttribute('aria-hidden','true');
      const draw=t=>{
        const p=opening?easing(t):1-easing(t);
        // Reveal the stacked reading pages only after the cover has started lifting.
        spread.style.visibility=p<=.075?'hidden':'visible';
        leaf.style.transform='perspective(1050px) rotateY('+(-p*89.5)+'deg)';
        leaf.style.opacity=String(1-Math.pow(p,5));
      };
      draw(0);
      return frame(900,draw,()=>{leaf.remove();cleanupSpread();});
    }
    const r=rect(right,shell), l=rect(left,shell);
    // The hinge remains exactly over the book binding during the rotation.
    // Use the real right-page bounds so the rear face lands on the left page.
    const hinge=r.x;
    const leaf=el('rb-hard-leaf',shell);leaf.inert=true;leaf.setAttribute('aria-hidden','true');
    const f=el('rb-hard-face rb-hard-front',leaf);f.append(clone(cover));
    const b=el('rb-hard-face rb-hard-back',leaf);b.append(clone(inside));
    el('rb-hard-edge',leaf);
    const cast=shadow(shell,r,1);
    // Natural hardcover: first shift the closed book to the binding while it
    // is still shut. Then swing only its front board from right to left.
    const alignment=.23;
    const draw=t=>{
      const p=opening?t:1-t;
      const slide=easing(Math.min(1,p/alignment));
      const turn=easing(Math.max(0,(p-alignment)/(1-alignment)));
      setBox(leaf,{
        x:c.x+(hinge-c.x)*slide,
        y:c.y+(r.y-c.y)*slide,
        w:c.w+(r.w-c.w)*slide,
        h:c.h+(r.h-c.h)*slide
      });
      leaf.style.transform='rotateY('+(-180*turn)+'deg)';
      // Do not paint any text under the closed/aligned cover. Once the board
      // lifts, only the RIGHT printed page may be seen. The left printed page
      // exists solely on the rear of the moving board until it has settled.
      spread.style.visibility=turn<=.001?'hidden':'visible';
      spread.style.clipPath='inset(0 0 0 '+hinge+'px)';
      f.style.visibility=turn<.5?'visible':'hidden';
      b.style.visibility=turn<.5?'hidden':'visible';
      // The page's printed side must be an opaque single layer.
      cast.style.opacity=String(Math.sin(Math.PI*turn)*.55);
    };
    draw(0);
    return frame(1480,draw,()=>{
      // Install the complete two-page spread in the same frame as the board
      // disappears. Thus no nonexistent, translated or duplicated page appears.
      leaf.remove();cast.remove();cleanupSpread();
    });
  }
  return {turn,hardcover,rect,clone,motion,mobile};
})();
