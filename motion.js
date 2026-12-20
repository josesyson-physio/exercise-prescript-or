(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const header = $('.prehead'), rail = $('#rail'), stage = $('#stage');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.18,.85,.22,1)';
  function play(el, frames, duration=400, delay=0) {
    if (el && !reduce.matches && el.animate)
      el.animate(frames,{duration,easing,delay,fill:'backwards'});
  }
  // Vector ribbon. It runs briefly after a decision and rests between actions.
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  header.prepend(canvas);
  const ctx = canvas.getContext('2d');
  let raf, start=0, origin=.62;
  function paint(now) {
    const t=Math.min(1, Math.max(0,(now-start)/2400));
    const phase=t*Math.PI*2, amplitude=reduce.matches?0:Math.sin(t*Math.PI);
    ctx.clearRect(0,0,960,200);
    for(let i=0;i<30;i++) {
      const a=i/29;
      ctx.beginPath();
      for(let x=0;x<=960;x+=5) {
        const u=x/960, wave=Math.sin(u*9+phase+a*2.2);
        const y=108+49*Math.cos(7*u-1.8*a+phase)+42*(a-.5)+
          48*amplitude*wave*Math.exp(-10*(u-origin)**2)+17*Math.sin(15*u+a*3-phase);
        ctx.lineTo(x,y);
      }
      ctx.strokeStyle='hsla('+(165+55*a)+',95%,75%,'+(.66-.38*a)+')';
      ctx.lineWidth=1.35;ctx.stroke();
    }
    if(t<1&&!reduce.matches&&!document.hidden)raf=requestAnimationFrame(paint);
  }
  canvas.width=960;canvas.height=200;
  function energize(x=.62) {
    if (!ctx) return;
    origin=x;cancelAnimationFrame(raf);start=performance.now();
    paint(start);
  }
  energize();
  reduce.addEventListener('change',energizeStatic);
  function energizeStatic(){energize()}
  // A travelling highlight survives replacement of the step buttons.
  let index=-1, question='', view='', oldX=0;
  const icons=[
    'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
    'M2 12h5l3-8 4 16 3-8h5',
    'M12 20S2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-10 12-10 12Z',
    'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    'M12 3v18M3 12h18',
    'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3'
  ];
  function sync() {
    const active=$('#rail [aria-current=step]');if(!active)return;
    const n=Number(active.dataset.step);
    for (const button of rail.querySelectorAll('button')) {
      const icon=button.querySelector('i');
      if(!icon||icon.firstElementChild)continue;
      const path=button.dataset.step<n?'M4 12l5 5L20 6':icons[button.dataset.step];
      icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
      button.setAttribute('aria-label',button.querySelector('span').textContent);
    }
    const current=$('.fq .ql')?.textContent || '';
    if(index!==n){
      const dx=oldX-active.offsetLeft;
      if(index!==-1)play(active,[{translate:dx+'px 0',opacity:.45},{translate:'0 0',opacity:1}],380);
      const dest=$('#stage .hero')||stage;
      play(dest,[{transform:'translateY(17px) scale(.978)',opacity:.3},{transform:'none',opacity:1}],440);
      if(n===5){
        play($('.hero .dial'),[{transform:'rotate(-18deg) scale(.6)'},{transform:'rotate(2deg) scale(1.05)',offset:.7},{transform:'none'}],790);
        stage.querySelectorAll('article.ex').forEach((el,i)=>play(el,[{opacity:0,transform:'perspective(800px) rotateX(-10deg) translateY(32px)'},{opacity:1,transform:'none'}],510,100+Math.min(i,6)*75));
      }
      index=n;energize(.28+n*.11);
    }
    oldX=active.offsetLeft;
    if(current && current!==question){
      play($('.fq'),[{opacity:.1,transform:'translateX(22px)'},{opacity:1,transform:'none'}],350);
      play($('.fdots .now'),[{scale:.4},{scale:1.45},{scale:1}],420);
    }
    question=current;
    const face=$('.views [aria-pressed=true][data-view]')?.dataset.view;
    if(face&&face!==view) {
      const svg=$('#bodySvg');
      play(svg,[{transform:'translateX('+(view?12:0)+'px)',opacity:.35},{transform:'none',opacity:1}],520);
      if(!reduce.matches) {
        const scan=document.createElement('div');scan.className='sweep';svg.after(scan);
        scan.style.top=svg.offsetTop+'px';
        play(scan,[{translate:'0 0',opacity:0},{opacity:1,offset:.15},{translate:'0 '+svg.clientHeight+'px',opacity:0}],1050);
        setTimeout(()=>scan.remove(),1100);
      }
    }
    view=face||'';
  }
  new MutationObserver(sync).observe(stage,{childList:true});
  sync();
  // Anchor the response to the actual touch, even when the app redraws the button.
  document.addEventListener('pointerdown',event=>{
    const target=event.target.closest('button:not(:disabled),.assessentry,.spot');
    if(!target||reduce.matches||event.button!==0)return;
    const spot=target.matches('.spot');
    const pulse=document.createElement('div');
    pulse.className='touch-wave'+(spot?' pinpoint':'');
    pulse.style.left=event.clientX+'px';pulse.style.top=event.clientY+'px';
    document.body.append(pulse);
    play(pulse,[{scale:.1,opacity:.95},{scale:spot?1.6:1,opacity:0}],spot?720:440);
    setTimeout(()=>pulse.remove(),750);
    if(!spot)play(target,[{scale:1},{scale:.945,offset:.24},{scale:1.025,offset:.65},{scale:1}],330);
    if(header.getBoundingClientRect().bottom>0)energize(event.clientX/innerWidth);
  },true);
  document.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduce.matches)return;
    const card=e.target.closest('.assessentry,.case,.btn.go,#dock [data-step="5"]');
    if(!card)return;
    const r=card.getBoundingClientRect();
    card.style.setProperty('--mx',e.clientX-r.left+'px');
    card.style.setProperty('--my',e.clientY-r.top+'px');
  },{passive:true});
  document.addEventListener('toggle',e=>{
    if(e.target.open&&e.target.matches('details.match')) play(e.target.querySelector('.poses,.rxfields,p'),[{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}]);
  },true);
})();
