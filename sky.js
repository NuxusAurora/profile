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

  let showing = false, request = 0, last = 0;
  function frame(now) {
    if (now - last > 32) {drawStars(now); last = now;}
    request = requestAnimationFrame(frame);
  }
  function update() {
    cancelAnimationFrame(request);
    if (!motion.matches && showing) request = requestAnimationFrame(frame);
    else if (showing) drawStars(0);
  }
  new IntersectionObserver(([entry]) => {showing = entry.isIntersecting;update();}).observe(home);
  motion.addEventListener('change', update);
})();