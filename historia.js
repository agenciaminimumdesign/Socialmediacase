(() => {
  const stage = document.querySelector('.story-stage');
  if (!stage) return;
  const slides = [...stage.querySelectorAll('.slide')];
  const section = stage.closest('.story');
  const previous = section.querySelector('.story-prev');
  const next = section.querySelector('.story-next');
  const toggle = section.querySelector('.story-toggle');
  const count = section.querySelector('.story-count b');
  const status = section.querySelector('[role="status"]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 4200;
  let current = 0;
  let inView = false;
  let opened = false;
  let paused = motion.matches;
  let timer;

  slides.forEach((slide, i) => slide.style.setProperty('--rot', ((i % 2 ? 1 : -1) * (2 + i)) + 'deg'));

  function show(index, announce) {
    current = index;
    stage.style.setProperty('--cur', current);
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-current', i === current);
      if (i === current) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
    });
    count.textContent = String(current + 1).padStart(2, '0');
    if (announce) status.textContent = slides[current].getAttribute('aria-label');
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    if (!opened || !inView || paused || document.hidden) return;
    timer = setTimeout(() => show((current + 1) % slides.length, false), interval);
  }

  // Abertura: o post inicial aparece sozinho e, em seguida, os outros saem de trás dele.
  function intro() {
    if (opened || stage.classList.contains('open')) return;
    if (motion.matches) {
      stage.classList.remove('waiting');
      stage.classList.add('open');
      opened = true;
      return;
    }
    stage.classList.remove('waiting');
    setTimeout(() => {
      slides.forEach((slide, i) => { slide.style.transitionDelay = (i * 90) + 'ms'; });
      stage.classList.add('open');
      setTimeout(() => {
        slides.forEach(slide => { slide.style.transitionDelay = ''; });
        opened = true;
        schedule();
      }, 1500);
    }, 1300);
  }

  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? 'Iniciar troca automática' : 'Pausar troca automática';
    schedule();
  }

  function go(direction) {
    if (!stage.classList.contains('open')) return;
    show((current + direction + slides.length) % slides.length, true);
  }

  previous.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  toggle.addEventListener('click', () => setPaused(!paused));
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    go(event.key === 'ArrowLeft' ? -1 : 1);
  });

  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  stage.addEventListener('touchcancel', () => { start = null; });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
  }, {passive: true});

  show(0, false);
  setPaused(motion.matches);
  if ('IntersectionObserver' in window) {
    stage.classList.add('waiting');
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .5;
      if (inView) intro();
      schedule();
    }, {threshold: .5});
    observer.observe(stage);
  } else {
    inView = true;
    intro();
  }
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => setPaused(motion.matches));
})();
