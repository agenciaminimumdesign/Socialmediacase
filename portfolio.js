const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobile = window.matchMedia('(max-width: 650px)');
const statement = document.querySelector('.statement');
const section = document.querySelector('.process');
const scene = document.querySelector('.stage-layout');
const sheets = [...document.querySelectorAll('.sheet')];
const buttons = [...document.querySelectorAll('[data-step]')];
const insight = document.querySelector('.insight');
const replay = document.querySelector('.replay');
const descriptions = [
  'Definimos o objetivo: mostrar o que torna uma marca reconhecível.',
  'Partimos de uma pergunta: como se destacar quando tanta gente faz algo parecido?',
  'O café traduz a ideia. Cada pessoa tem seu jeito de preparar e servir.',
  '“Ninguém faz como você!” dá uma resposta direta à pergunta do post.',
  'O laranja destaca “NINGUÉM” e “VOCÊ!”. A hierarquia conduz a leitura.'
];

let progress = 0;
let expanded = false;
let viewportFrame = 0;

function ease(start, end, value) {
  const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

function paint(value) {
  progress = value;
  const tilt = ease(0, .49, value);
  const spread = ease(.08, .92, value);
  const closedX = mobile.matches ? 36 : 51;
  const openX = mobile.matches ? 28 : 49;
  const style = scene.style;
  style.setProperty('--angle', (-11 * tilt) + 'deg');
  style.setProperty('--sx', 1 - .17 * tilt);
  style.setProperty('--open', spread);
  style.setProperty('--cover', 1 - ease(.05, .21, value));
  style.setProperty('--panel', .36 * spread);
  style.setProperty('--ref', ease(.15, .66, value));
  style.setProperty('--scale', 1 + .12 * (1 - tilt));
  style.setProperty('--deck-x', (closedX + (openX - closedX) * spread) + '%');
  sheets.forEach((sheet, i) => {
    sheet.style.setProperty('--spread', ease(.08 + .055 * i, .67 + .075 * i, value));
  });
  for (const button of buttons) {
    const i = Number(button.dataset.step) - 1;
    button.parentElement.style.setProperty('--show', ease(.08 + .095*i, .37 + .095*i, value));
  }
}

function selectStep(index) {
  buttons.forEach(button => {
    if (Number(button.dataset.step) === index + 1) button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
  sheets.forEach((sheet, i) => sheet.classList.toggle('is-active', i === index));
  insight.textContent = index >= 0 ? descriptions[index] : expanded ? 'Selecione uma etapa para explorar o post.' : '';
}

// Ao alinhar a seção na tela, a abertura toca sozinha como um vídeo (1,85 s); a rolagem segue livre.
let animationFrame = 0;

function playTo(target, finished) {
  cancelAnimationFrame(animationFrame);
  const from = progress;
  const duration = Math.abs(target - from) * (target === 1 ? 1850 : 850);
  replay.hidden = true;
  function finish() {
    paint(target);
    replay.hidden = target === 0 || reduced.matches;
    if (finished) finished();
  }
  if (reduced.matches || duration < 16) {
    finish();
    return;
  }
  const started = performance.now();
  function tick(now) {
    const fraction = Math.min(1, (now - started) / duration);
    if (fraction >= 1) {
      finish();
      return;
    }
    paint(from + (target - from) * fraction);
    animationFrame = requestAnimationFrame(tick);
  }
  animationFrame = requestAnimationFrame(tick);
}

function showLayers(show) {
  if (expanded === show) return;
  expanded = show;
  selectStep(-1);
  playTo(show ? 1 : 0);
}

function update() {
  viewportFrame = 0;
  const rect = section.getBoundingClientRect();
  const height = window.innerHeight;
  // Abre quando a seção quase chegou ao topo; só fecha quando o visitante volta bem acima dela.
  if (!expanded && rect.top <= height * .14 && rect.bottom > height * .5) showLayers(true);
  else if (expanded && rect.top > height * .55) showLayers(false);
}

function queueViewportCheck() {
  if (!viewportFrame) viewportFrame = requestAnimationFrame(update);
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    showLayers(true);
    selectStep(Number(button.dataset.step) - 1);
  });
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) showLayers(true);
  });
}
replay.addEventListener('click', () => {
  selectStep(-1);
  playTo(0, () => { if (expanded) playTo(1); });
});

function applyMotionPreference() {
  document.documentElement.classList.toggle('motion', !reduced.matches);
  playTo(expanded ? 1 : 0);
}

if ('IntersectionObserver' in window) {
  const revealText = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      statement.classList.add('seen');
      revealText.disconnect();
    }
  }, {threshold:.23, rootMargin:'0px 0px -29% 0px'});
  revealText.observe(statement);
} else statement.classList.add('seen');

window.addEventListener('scroll', queueViewportCheck, {passive:true});
window.addEventListener('resize', queueViewportCheck);
window.addEventListener('pageshow', queueViewportCheck);
mobile.addEventListener('change', () => paint(progress));
reduced.addEventListener('change', applyMotionPreference);
applyMotionPreference();
update();

// O fechamento retoma a entrada da frase de impacto.
const closing = document.querySelector('.closing');
if (closing) {
  if ('IntersectionObserver' in window) {
    const revealClosing = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        closing.classList.add('seen');
        revealClosing.disconnect();
      }
    }, {threshold: .3});
    revealClosing.observe(closing);
  } else closing.classList.add('seen');
}
