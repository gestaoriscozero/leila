/* Melhoria opcional. Sem este arquivo, todo o conteúdo já está visível e os links funcionam. */
(() => {
  const d = document, $ = (s, r = d) => [...r.querySelectorAll(s)];
  if (!('IntersectionObserver' in window)) return;

  // 1. Índices e painel de etapas: marcam o trecho em leitura. É estado, não animação.
  for (const guia of $('[data-guia]')) {
    const links = $('a[href^="#"]', guia), alvos = links.map(a => d.getElementById(a.hash.slice(1)));
    const painel = guia.closest('[data-etapa]');
    const io = new IntersectionObserver(es => {
      for (const x of es) {
        if (!x.isIntersecting) continue;
        const i = alvos.findIndex(t => t && x.target.contains(t));
        links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
        if (painel) painel.dataset.etapa = i + 1;
      }
    }, {rootMargin: '-42% 0px -56% 0px'});
    alvos.forEach(t => t && io.observe(t.closest('.etapa,.trecho') || t));
  }

  // 2. O menu do celular também fecha com Esc e ao tocar fora.
  const menu = d.querySelector('.menu');
  d.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && menu.open) { menu.open = false; menu.firstElementChild.focus(); }
  });
  d.addEventListener('click', ev => { if (menu.open && !menu.contains(ev.target)) menu.open = false; });

  // 3. Entradas: só elementos abaixo da tela aguardam. O que já está visível nunca some.
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const todos = $('[data-m]'), solta = x => x.classList.remove('espera');
  try {
    const io = new IntersectionObserver(es => {
      for (const x of es) {
        // Quem ficou para trás em um salto para âncora também aparece.
        if (x.isIntersecting || x.boundingClientRect.top < 0) {
          if (x.target.classList.contains('espera')) x.target.classList.add('chega');
          solta(x.target);
          io.unobserve(x.target);
        }
      }
    });
    for (const x of todos.filter(y => y.getBoundingClientRect().top > innerHeight)) { x.classList.add('espera'); io.observe(x); }
    addEventListener('beforeprint', () => todos.forEach(solta));
  } catch { todos.forEach(solta); }
})();
