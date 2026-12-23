(() => {
  const canvas = document.querySelector('#terrain');
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof flatirons === 'undefined') return;

  const W = 880, H = 503;
  const {sin, cos, PI, exp, min, max, abs, floor, sqrt} = Math;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('.motion');
  const dots = [], waves = [];
  const smooth = value => {
    const t = min(1,max(0,value));
    return t*t*(3-2*t);
  };
  const mix = (a,b,f) => a+(b-a)*f;

  // Drape a loose mesh over the skyline, leaning down the sandstone faces.
  function build() {
    const {ridge, shade, step} = flatirons;
    const gap = max(7.6, W*5.1/canvas.clientWidth);
    const rows = Math.round(407/gap);
    const lastRow = shade.length/ridge.length-1;
    dots.length = 0;
    for (let col=0; col*gap<W+225; col++) {
      const u = col*gap;
      const index = min(u/step,ridge.length-1.01);
      const top = mix(ridge[floor(index)],ridge[floor(index)+1],index%1);
      for (let row=0; row<=rows; row++) {
        const z = row/rows;
        const x = u-176*z+z*19*sin(u/116+z*7);
        if (x<0 || x>W+22) continue;
        const fold = 33*sin(u/65+z*5)+13*cos(u/34-z*4)+23*sin(u/129-z*8);
        const y = mix(top,562,z)+sin(z*PI)*fold;
        if (y>H+32) continue;
        const fade = smooth((x-113+142*smooth((y-172)/325))/147);
        const ink = shade.charCodeAt(min(lastRow,Math.round(y/step))*ridge.length+Math.round(x/step));
        const shadow = smooth((ink-52)/168);
        const size = mix(.128+.16*shadow,.19+.065*cos(u/61-z*10),smooth((y-310)/160));
        const r = gap*fade*size;
        if (r>.1) dots.push({x,y,r,z});
      }
    }
  }

  let aspect=1, frame=0, pointer=null, lastTrail=null;
  let visible=false, paused=false, clock=0, previous=null;
  function render(now) {
    ctx.clearRect(0,0,W,H*aspect);
    ctx.strokeStyle='rgba(21,58,224,.33)';
    ctx.lineWidth=.85;
    ctx.beginPath();
    for (let x=30; x<W; x+=82) for (let y=48*aspect; y<H*aspect; y+=82*aspect) {
      ctx.moveTo(x-4,y); ctx.lineTo(x+4,y);
      ctx.moveTo(x,y-4); ctx.lineTo(x,y+4);
    }
    ctx.stroke();

    const progress = motion.matches ? 1 : min(1,now/3200);
    const swell = progress<1 ? sin(PI*progress) : 0;
    const phase = now*2*PI/12000;
    for (let i=waves.length-1; i>=0; i--) {
      const wave=waves[i];
      const age=max(0,(now-wave.start)/wave.duration);
      if (age>=1) { waves.splice(i,1); continue; }
      wave.front=age*wave.range;
      wave.energy=wave.power*smooth(age*16)*(1-age)**1.5;
    }
    ctx.fillStyle='#1637dd';
    ctx.beginPath();
    for (const {x,y,r,z} of dots) {
      let lift=0, drift=0, scale=1;
      // Two slow waves travel through the mesh. Keep the ridge nearly still.
      if (!motion.matches) {
        const roll = sin(x/91+z*5-2*phase);
        const cross = cos(x/159-z*8+phase);
        lift = (2+4*z)*roll+(1+z)*cross;
        drift = (1+z)*cross;
        scale += .045*roll;
      }
      if (swell) {
        const roll = swell*sin(x/79+z*5-progress*PI*4);
        lift += (6+z*11)*roll;
        drift += 4*roll;
        scale += .18*roll;
      }
      for (const wave of waves) {
        const dx=x-wave.x, dy=y-wave.y;
        const distance=sqrt(dx*dx+dy*dy);
        const d=distance-wave.front;
        if (abs(d)>162) continue;
        const pulse=wave.energy*exp(-d*d/5350);
        const crest=pulse*cos(d/23);
        lift+=14*crest;
        drift+=8*pulse*sin(d/23)*dx/(distance+1);
        scale+=.45*crest;
      }
      const px=x+drift, py=(y-lift)*aspect, radius=r*max(.35,min(1.45,scale));
      ctx.moveTo(px+radius,py);
      ctx.arc(px,py,radius,0,2*PI);
    }
    ctx.fill();
  }

  function syncMotion() {
    if (visible && !document.hidden && !paused && !motion.matches) {
      if (!frame) frame=requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame=0;
      previous=null;
      leave();
    }
  }
  function emit(point,now,power,range,duration) {
    waves.push({...point,start:now,power,range,duration});
    if (waves.length>5) waves.shift();
    lastTrail={...point,time:now};
  }
  function tick(timestamp) {
    frame=requestAnimationFrame(tick);
    const elapsed = previous===null ? 0 : timestamp-previous;
    if (previous!==null && clock>=3200 && !pointer && !waves.length && elapsed<32) return;
    previous=timestamp;
    clock+=min(elapsed,100);
    if (pointer && clock-lastTrail.time>1050) emit(pointer,clock,.72,385,1370);
    render(clock);
  }
  function interact(e) {
    if (paused || motion.matches || !e.isPrimary) return;
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)*W/rect.width;
    const y=(e.clientY-rect.top)*H/rect.height;
    const now=clock;
    pointer={x,y};
    if (e.type==='pointerdown') {
      emit(pointer,now,1.55,605,1430);
    } else if (!lastTrail || (now-lastTrail.time>105 && Math.hypot(x-lastTrail.x,y-lastTrail.y)>38)) {
      emit(pointer,now,.85,375,1120);
    }
  }
  function leave() { pointer=lastTrail=null; }
  canvas.addEventListener('pointermove',interact,{passive:true});
  canvas.addEventListener('pointerdown',interact,{passive:true});
  canvas.addEventListener('pointerup',e=>{ if(e.pointerType!=='mouse') leave(); });
  canvas.addEventListener('pointerleave',leave);
  canvas.addEventListener('pointercancel',leave);
  window.addEventListener('blur',leave);
  toggle.addEventListener('click',()=>{
    paused=!paused;
    toggle.classList.toggle('paused',paused);
    toggle.title=(paused?'Play':'Pause')+' landscape animation';
    toggle.setAttribute('aria-label',toggle.title);
    syncMotion();
  });
  document.addEventListener('visibilitychange',syncMotion);

  function reset() {
    leave();
    waves.length=0;
    toggle.hidden=motion.matches;
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    const scale=min(devicePixelRatio||1,2);
    canvas.width=Math.round(canvas.clientWidth*scale);
    canvas.height=Math.round(canvas.clientHeight*scale);
    aspect=(canvas.height/H)/(canvas.width/W);
    ctx.setTransform(canvas.width/W,0,0,canvas.width/W,0,0);
    build();
    render(clock);
    canvas.classList.add('ready');
    syncMotion();
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    syncMotion();
  }).observe(canvas);
  motion.addEventListener('change',reset);
  new ResizeObserver(reset).observe(canvas);
})();
