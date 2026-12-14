(() => {
  const section = document.querySelector('.case');
  if (!section) return;
  const stage = section.querySelector('.case-stage');
  const slides = [...stage.querySelectorAll('.case-slide')];
  const previous = section.querySelector('.case-prev');
  const next = section.querySelector('.case-next');
  const count = section.querySelector('.case-count b');
  const status = section.querySelector('[role="status"]');
  let current = 0;

  slides.forEach(slide => slide.querySelectorAll('.rv').forEach((el, n) => el.style.setProperty('--n', n)));

  function show(index, announce) {
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-current', i === index);
      slide.classList.toggle('is-prev', i < index);
      if (i === index) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
      slide.querySelectorAll('button').forEach(button => { button.tabIndex = i === index ? 0 : -1; });
    });
    current = index;
    count.textContent = String(index + 1).padStart(2, '0');
    if (announce) status.textContent = slides[index].getAttribute('aria-label');
  }

  const go = direction => show((current + direction + slides.length) % slides.length, true);
  previous.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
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

  // Feed ampliado
  const box = document.querySelector('.lightbox');
  const boxImage = box.querySelector('img');
  const boxScroll = box.querySelector('.lb-scroll');
  let opener = null;
  for (const button of stage.querySelectorAll('.case-feed')) {
    button.addEventListener('click', () => {
      opener = button;
      boxImage.src = button.dataset.full;
      boxImage.alt = button.dataset.alt;
      boxScroll.scrollTop = 0;
      box.showModal();
    });
  }
  box.querySelector('.lb-close').addEventListener('click', () => box.close());
  box.addEventListener('click', event => { if (event.target === box) box.close(); });
  box.addEventListener('close', () => { if (opener) opener.focus(); });

  show(0, false);
})();
