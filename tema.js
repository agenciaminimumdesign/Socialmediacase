// Tema claro/escuro. Roda no <head> para aplicar o tema salvo antes da primeira pintura.
(() => {
  const KEY = 'portfolio-tema';
  const colors = { dark: '#141211', light: '#efe7da' };
  const root = document.documentElement;

  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function apply(theme, save) {
    if (theme !== 'light' && theme !== 'dark') theme = 'dark';
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = colors[theme];
    document.querySelectorAll('[data-theme-set]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.themeSet === theme));
    });
    if (save) {
      try { localStorage.setItem(KEY, theme); } catch (e) { /* modo privado: mantém só nesta visita */ }
    }
  }

  // O tema escuro é o padrão aprovado. O claro só aparece quando o visitante escolhe.
  apply(read() || 'dark', false);

  document.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.theme, false);
    document.querySelectorAll('[data-theme-set]').forEach(button => {
      button.addEventListener('click', () => {
        root.classList.add('theme-fade');
        apply(button.dataset.themeSet, true);
        clearTimeout(apply.fadeTimer);
        apply.fadeTimer = setTimeout(() => root.classList.remove('theme-fade'), 700);
      });
    });
  });
})();
