(() => {
  const header = document.querySelector('header');
  const nav = document.querySelector('nav');
  const menu = document.querySelector('#menu');
  const theme = document.querySelector('#theme');
  const zen = document.querySelector('#zen');
  const links = [...nav.querySelectorAll('a')];

  function setIcon(button, name, label) {
    button.querySelector('use').setAttribute('href', '#' + name);
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function setTheme(light) {
    document.documentElement.dataset.theme = light ? 'day' : 'night';
    if (light) setIcon(theme, 'moon', '切换到夜晚');
    else setIcon(theme, 'sun', '切换到白天');
  }
  try { setTheme(localStorage.getItem('sky-theme') === 'day'); } catch {}
  theme.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme !== 'day');
    try { localStorage.setItem('sky-theme', document.documentElement.dataset.theme); } catch {}
  });

  function showLandscape(on) {
    document.body.classList.toggle('zen', on);
    for (const el of document.querySelectorAll('.part,footer')) el.inert = on;
    if (on) {
      scrollTo({top: 0, behavior: 'instant'});
      setIcon(zen, 'shrink', '恢复界面');
    } else setIcon(zen, 'expand', '隐藏界面，欣赏风景');
  }
  zen.addEventListener('click', () => showLandscape(!document.body.classList.contains('zen')));
  const menuOpen = () => menu.getAttribute('aria-expanded') === 'true';
  function showMenu(on) {
    menu.setAttribute('aria-expanded', String(on));
    menu.setAttribute('aria-label', on ? '收起菜单' : '展开菜单');
  }
  document.addEventListener('click', event => {
    if (menu.contains(event.target)) showMenu(!menuOpen());
    else showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (menuOpen()) { showMenu(false); menu.focus(); }
    if (document.body.classList.contains('zen')) showLandscape(false);
  });

  function syncHeader() {
    header.classList.toggle('solid', scrollY > 36);
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const current = links.filter(link => document.querySelector(link.hash).getBoundingClientRect().top <= 80).pop();
    const active = atEnd ? links.at(-1) : current;
    for (const link of links) {
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', syncHeader, { passive: true });
  window.addEventListener('resize', syncHeader);
  syncHeader();
  const clock = document.querySelector('time');
  function tick() { clock.textContent = new Date().toTimeString().slice(0, 8); }
  tick();
  setInterval(tick, 1000);

  for (const button of document.querySelectorAll('[data-project]')) {
    const dialog = document.getElementById(button.dataset.project);
    button.addEventListener('click', () => {
      dialog.showModal();
      dialog.dispatchEvent(new Event('project-open'));
    });
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    });
  }
})();