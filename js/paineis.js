/* Cada aba de cima abre como um painel grande sobre o escritório (a Gestão já tem o dela). */
(() => {
  const stage = document.querySelector('#stage');
  let aberto = null;
  function posicionar() {
    if (!aberto) return;
    const r = stage.getBoundingClientRect(), faixa = document.querySelector('#deptpills');
    const topo = r.top + (faixa && faixa.offsetHeight ? faixa.offsetTop + faixa.offsetHeight + 8 : 8);
    Object.assign(aberto.style, { top: topo + 'px', left: (r.left + 10) + 'px', width: (r.width - 20) + 'px', height: (r.bottom - topo - 10) + 'px' });
  }
  function fechar() {
    if (!aberto) return;
    aberto.classList.remove('grande');
    aberto.removeAttribute('style');
    aberto.querySelector(':scope > .fecha-painel').remove();
    aberto = null;
  }
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
    fechar();
    if (t.dataset.tab === 'gestao' || innerWidth < 900) return;
    aberto = document.querySelector('#pane-' + t.dataset.tab);
    aberto.classList.add('grande');
    const x = document.createElement('button');
    x.className = 'btn fecha-painel'; x.textContent = '✕'; x.title = 'Fechar (Esc)';
    x.addEventListener('click', fechar);
    aberto.prepend(x);
    posicionar();
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.querySelector('#modal').classList.contains('hidden')) fechar(); });
  addEventListener('resize', posicionar);
})();
