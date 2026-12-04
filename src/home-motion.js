const clamp = value => Math.max(0, Math.min(1, value));

export function bindHomeMotion(panel) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = panel.querySelector('.home-feature, .auth-intro');
  const stage = hero.querySelector('.home-stage');
  const sections = [...panel.querySelectorAll('.home-discovery, .home-process, .home-support')];
  const layers = sections.map(section => ({
    section,
    items: [...section.querySelectorAll('.explore-option, ol li, .home-scam-check')],
  }));
  let scene;
  let frame;
  let started;
  let lastFrame;
  let revision = 0;
  let inputX = 0;
  let inputY = 0;
  let yaw = -.78;
  let pitch = -.1;

  function draw(time) {
    frame = undefined;
    const heroRect = hero.getBoundingClientRect();
    const viewport = window.innerHeight;
    const progress = clamp((viewport * .18 - heroRect.top) / Math.max(stage.clientHeight * .85, 1));
    panel.style.setProperty('--hero-depth', progress.toFixed(3));
    for (const { section, items } of layers) {
      const top = section.getBoundingClientRect().top;
      items.forEach(item => {
        const itemTop = top + item.offsetTop;
        const entry = 1 - clamp((viewport * .94 - itemTop) / (viewport * .43));
        const exit = clamp(-itemTop / (viewport * .52));
        item.style.setProperty('--panel-tilt', (entry * 27 - exit * 10).toFixed(2) + 'deg');
        item.style.setProperty('--panel-depth', (-entry * 100 - exit * 36).toFixed(1) + 'px');
        item.style.setProperty('--panel-lift', (entry * 36).toFixed(1) + 'px');
      });
    }
    if (!scene || heroRect.bottom <= 0 || heroRect.top >= viewport) {
      lastFrame = undefined;
      return;
    }
    started ??= time;
    const arrival = 1 - Math.pow(1 - clamp((time - started) / 1350), 3);
    const targetYaw = -.78 + arrival * .72 + progress * 1.05 + inputX;
    const targetPitch = -.10 + arrival * .10 + progress * .16 + inputY;
    const damping = 1 - Math.exp(-Math.min((time - (lastFrame ?? time)) || 16, 50) / 84);
    lastFrame = time;
    yaw += (targetYaw - yaw) * damping;
    pitch += (targetPitch - pitch) * damping;
    scene.render(yaw, pitch, (1 - arrival) * -.26 + progress * .25);
    if (arrival < 1 || Math.abs(targetYaw - yaw) + Math.abs(targetPitch - pitch) > .001) queue();
  }

  function queue() {
    if (frame === undefined) frame = requestAnimationFrame(draw);
  }

  function trackPointer(event) {
    if (event.pointerType === 'touch') return;
    const bounds = stage.getBoundingClientRect();
    inputX = (clamp((event.clientX - bounds.left) / bounds.width) - .5) * .68;
    inputY = (clamp((event.clientY - bounds.top) / bounds.height) - .5) * .27;
    queue();
  }

  function resetPointer() {
    inputX = inputY = 0;
    queue();
  }

  function stop() {
    revision += 1;
    window.removeEventListener('scroll', queue);
    window.removeEventListener('resize', queue);
    hero.removeEventListener('pointermove', trackPointer);
    hero.removeEventListener('pointerleave', resetPointer);
    cancelAnimationFrame(frame);
    frame = started = lastFrame = undefined;
    inputX = inputY = 0;
    scene?.dispose();
    scene = undefined;
    panel.classList.remove('has-home-motion');
    panel.style.removeProperty('--hero-depth');
    for (const { items } of layers) {
      for (const item of items) {
        item.style.removeProperty('--panel-tilt');
        item.style.removeProperty('--panel-depth');
        item.style.removeProperty('--panel-lift');
      }
    }
  }

  function applyPreference() {
    stop();
    if (preference.matches || document.documentElement.dataset.reducedMotion === 'true') return;
    const activeRevision = revision;
    panel.classList.add('has-home-motion');
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    hero.addEventListener('pointermove', trackPointer, { passive: true });
    hero.addEventListener('pointerleave', resetPointer);
    queue();
    void import('./opportunity-scene.js').then(({ mountOpportunityScene }) => {
      if (activeRevision !== revision || !panel.isConnected) return;
      scene = mountOpportunityScene(stage, queue);
      queue();
    }).catch(() => {
      // Keep the still artwork in place on devices that cannot initialize WebGL.
    });
  }

  applyPreference();
  preference.addEventListener('change', applyPreference);
  return () => {
    stop();
    preference.removeEventListener('change', applyPreference);
  };
}
