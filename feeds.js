(() => {
  const stage = document.querySelector('.feed-stage');
  const feeds = [...stage.querySelectorAll('.feed')];
  const previous = stage.querySelector('.feed-prev');
  const next = stage.querySelector('.feed-next');
  const toggle = stage.querySelector('.feed-toggle');
  const status = stage.querySelector('[role="status"]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 5000;
  const fade = 600;
  let current = 0;
  let inView = false;
  let paused = motion.matches;
  let timer;
  let cleanup;
  let enteredAt = 0;

  // The visible text and the accessible name stay separate so letters are read as a phrase.
  for (const feed of feeds) {
    feed.querySelectorAll('figcaption > span').forEach((line, row) => {
      const letters = Array.from(line.textContent, (character, index) => {
        const letter = document.createElement('span');
        letter.className = 'letter';
        letter.textContent = character;
        if (character === '&') letter.classList.add('amp');
        if (line.textContent.endsWith(' seu') && index > line.textContent.indexOf(' ')) {
          letter.classList.add('script');
        }
        letter.style.setProperty('--entry', (row * 248 + index * 39) + 'ms');
        letter.style.setProperty('--exit', (row * 58 + index * 10) + 'ms');
        return letter;
      });
      line.replaceChildren(...letters);
    });
  }

  function schedule() {
    clearTimeout(timer);
    if (!inView || document.hidden || paused) return;
    timer = setTimeout(() => move(1, false), interval);
  }

  function finishFade() {
    clearTimeout(cleanup);
    stage.classList.remove('switching');
    for (const feed of feeds) feed.classList.remove('is-leaving', 'interrupted');
  }

  function move(direction, manual = true) {
    finishFade();
    const from = feeds[current];
    current = (current + direction + feeds.length) % feeds.length;
    const to = feeds[current];
    from.classList.remove('is-current');
    from.setAttribute('aria-hidden', 'true');
    if (!motion.matches) {
      // Repeated taps should not flash the full outgoing label mid-reveal.
      if (performance.now() - enteredAt < 1700) from.classList.add('interrupted');
      from.classList.add('is-leaving');
      stage.classList.add('switching', 'rotating');
      cleanup = setTimeout(finishFade, fade + 30);
    }
    enteredAt = performance.now();
    to.classList.add('is-current');
    to.removeAttribute('aria-hidden');
    if (manual) status.textContent = to.getAttribute('aria-label');
    schedule();
  }

  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? 'Iniciar troca automática' : 'Pausar troca automática';
    schedule();
  }

  function setVisibility(visible) {
    inView = visible;
    if (visible && !stage.classList.contains('started')) {
      enteredAt = performance.now();
      stage.classList.remove('waiting');
      stage.classList.add('started');
    }
    schedule();
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  toggle.addEventListener('click', () => setPaused(!paused));
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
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
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
  }, {passive: true});

  // Start the first five seconds when the portfolio actually comes into view.
  if ('IntersectionObserver' in window) {
    stage.classList.add('waiting');
    const observer = new IntersectionObserver(([entry]) => {
      setVisibility(entry.intersectionRatio >= .46);
    }, { threshold: .46 });
    observer.observe(stage);
  } else setVisibility(true);

  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => setPaused(motion.matches));
  setPaused(motion.matches);
})();
