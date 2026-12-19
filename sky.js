(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sky = document.querySelector('#starlight');
  const ctx = sky.getContext('2d');
  const home = document.querySelector('#home');
  const stars = Array.from({length: 120}, () => ({
    x: Math.random(), y: Math.random(), depth: .15 + .85 * Math.random(),
    phase: Math.random() * 2 * Math.PI
  }));
  let width, height, px = 0, py = 0, tx = 0, ty = 0;
  new ResizeObserver(() => {
    width = sky.clientWidth;
    height = sky.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    sky.width = width * dpr;
    sky.height = height * dpr;
    ctx.scale(dpr, dpr);
    drawStars(0);
  }).observe(sky);
  home.addEventListener('pointermove', e => {
    tx = e.clientX / width - .5;
    ty = e.clientY / height - .5;
  });
  home.addEventListener('pointerleave', () => { tx = ty = 0; });

  function drawStars(time) {
    px += (tx - px) * .075;
    py += (ty - py) * .075;
    ctx.clearRect(0, 0, width, height);
    const daylight = document.documentElement.dataset.theme === 'day';
    ctx.fillStyle = daylight ? '#fff7cb' : '#e6f8ff';
    for (const star of stars) {
      const z = star.depth;
      const x = star.x * width - px * 52 * z;
      const y = star.y * height - py * 38 * z;
      const light = Math.sin(time * .0014 + star.phase);
      ctx.globalAlpha = (.55 + light * .4) * z * (daylight ? .52 : 1);
      ctx.beginPath();
      ctx.arc(x, y, z * (y > height * .58 ? 2.3 : 1.45), 0, 2 * Math.PI);
      ctx.fill();
    }
  }

  // Sample four spiral arms. Rotate in model space before perspective projection.
  const cloud = document.querySelector('#galaxy');
  const dialog = document.querySelector('#cluster');
  let yaw = 0, pitch = .53;
  const dust = Array.from({length: 6400}, (_, i) => {
    const r = Math.pow(Math.random(), 1.36);
    const angle = i % 4 * Math.PI / 2 + 5.2 * r + (Math.random() - .5) * 1.1;
    const offset = () => (Math.random() + Math.random() - 1) * .13;
    return {
      x: r * Math.cos(angle) + offset(), y: offset() * (1 - r * .6),
      z: r * Math.sin(angle) + offset(), size: .6 + Math.random() ** 4 * 2.4,
      color: r < .17 || i % 7 === 0 ? '#ffdda0' : ['#d0faff','#8bcaff','#86a3fe','#fff4ea'][i % 4]
    };
  });
  function drawGalaxy(canvas) {
    const c = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    c.globalCompositeOperation = 'source-over';
    const bg = c.createRadialGradient(0,0,0,0,0,500);
    bg.addColorStop(0,'#334971'); bg.addColorStop(.48,'#122955'); bg.addColorStop(1,'#040c23');
    c.save();
    c.translate(w/2,h/2);
    c.rotate(-.27);
    c.fillStyle = bg;
    c.fillRect(-w,-h,w*2,h*2);
    c.globalCompositeOperation = 'lighter';
    const a = Math.cos(yaw), b = Math.sin(yaw), u = Math.cos(pitch), v = Math.sin(pitch);
    for (const p of dust) {
      const z = p.x*b + p.z*a;
      const scale = 2.9 / (3.1 + u*z + v*p.y);
      const x = (a*p.x - b*p.z) * 427 * scale, y = (p.y*u - v*z) * 427 * scale;
      const size = p.size * scale;
      c.fillStyle = p.color;
      c.globalAlpha = .76;
      c.fillRect(x,y,size,size);
      if (size > 1.5) {
        c.globalAlpha = .07;
        c.fillRect(x-size,y-size,size*3,size*3);
      }
    }
    c.restore();
  }
  drawGalaxy(document.querySelector('#preview-stars'));
  let drag = null;
  cloud.addEventListener('pointerdown', e => {
    cloud.setPointerCapture(e.pointerId);
    drag = {x:e.clientX, y:e.clientY, yaw, pitch};
  });
  cloud.addEventListener('pointermove', e => {
    if (!drag) return;
    yaw = drag.yaw + (e.clientX - drag.x) * .012;
    pitch = drag.pitch + (e.clientY - drag.y) * .012;
    drawGalaxy(cloud);
  });
  cloud.addEventListener('lostpointercapture', () => drag = null);
  dialog.addEventListener('keydown', e => {
    const directions = {ArrowDown:[0,1], ArrowUp:[0,-1], ArrowLeft:[-1,0], ArrowRight:[1,0]};
    if (!Object.hasOwn(directions, e.key)) return;
    e.preventDefault();
    const [dx,dy] = directions[e.key];
    yaw += dx * .14;
    pitch += dy * .14;
    drawGalaxy(cloud);
  });

  let showing = false, request, last = 0;
  function frame(now) {
    if (now - last > 32) {
      if (dialog.open && !drag) {
        yaw += Math.min(now - last, 60) * .00017;
        drawGalaxy(cloud);
      } else if (showing && !dialog.open) drawStars(now);
      last = now;
    }
    request = requestAnimationFrame(frame);
  }
  function update() {
    cancelAnimationFrame(request);
    if (dialog.open) drawGalaxy(cloud);
    if (!motion.matches && (dialog.open || showing)) request = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {showing = entry.isIntersecting;update();}).observe(home);
  motion.addEventListener('change', update);
  dialog.addEventListener('project-open', update);
  dialog.addEventListener('close', update);

  // A still rendering of the harmonics above the keys.
  const c = document.querySelector('#preview-piano').getContext('2d');
  const gradient = c.createLinearGradient(0,0,250,560);
  gradient.addColorStop(0,'#392a5c');
  gradient.addColorStop(.43,'#ba6280');
  gradient.addColorStop(1,'#ffc888');
  c.fillStyle = gradient;
  c.fillRect(0,0,1000,560);
  c.fillStyle = '#ffe1a7';
  c.beginPath(); c.arc(687,176,78,0,Math.PI*2); c.fill();
  for (let i=0; i<74; i++) {
    c.beginPath();
    for (let x=0; x<=1000; x+=4) {
      const y = 240 + i * 4 + Math.sin(x/126 + i/21) * 45 + Math.cos(x/86 - i/18) * 24;
      c.lineTo(x,y);
    }
    c.lineTo(1000,560); c.lineTo(0,560);
    c.fillStyle = 'hsl('+(339-i*1.6)+' 39% '+(67-i*.68)+'%)';
    c.fill();
    c.strokeStyle = '#ffe0ce66'; c.stroke();
  }
  c.translate(-26,420);
  c.rotate(-.074);
  for (let i=0; i<15; i++) {
    c.fillStyle = '#fff0df';
    c.beginPath(); c.roundRect(i*72,0,68,250,7); c.fill();
  }
  for (let i=0; i<15; i++) {
    if ([2,6].includes(i%7)) continue;
    c.fillStyle = '#241f40';
    c.beginPath(); c.roundRect(i*72+48,0,44,111,6); c.fill();
  }
})();