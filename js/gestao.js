/* ===========================================================
   gestao.js (tela) — Gestão: painel grande com o dia e o mês de cada loja.
   =========================================================== */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reais = v => v == null ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const curto = v => v == null ? '—' : Math.abs(v) < 1000 ? reais(v)
    : 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil';
  const br = m => m.split('-').reverse().join('/');
  const dm = d => br(d).slice(0, 5);
  const nomeCurto = n => String(n).replace(/^(ITAL'IN HOUSE|MULTISHINE)\s+/i, '').replace(/\s+(ME|LTDA)$/i, '')
    .toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()).replace('Sao ', 'São ').replace(/^Jau$/, 'Jaú');
  const ST = { fechado: ['Fechado', 'ok'], fechado_ressalvas: ['Com ressalvas', 'aten'], pendente: ['Pendente', 'urg'], 'sem fechamento': ['Sem fechamento', ''] };
  const CENTRAL = 'https://script.google.com/macros/s/AKfycbx4rJdGb84cmT7u4WvvFbP3YcBdTkN0jXQ9gntPU-zK32-ZkA12_wJFzR5Xj8nsI2JC/exec';
  let vista = 'hoje', mes = '', aviso = '', pedido = 0;
  const textos = {};                  // o que o botão de cada loja copia

  async function api(url) {
    try { return await (await fetch(url)).json(); }
    catch (e) { return { ok: false, motivo: 'o escritório não respondeu' }; }
  }
  const erro = m => `<p class="hint" style="color:var(--warn)">${esc(m || 'reinicie o escritório')}</p>`;
  const chip = (texto, tipo) => `<span class="ges-chip ${tipo || ''}">${texto}</span>`;
  const kpi = (rotulo, valor, tipo) => `<div class="ges-kpi ${tipo || ''}"><small>${rotulo}</small><b>${valor}</b></div>`;

  /* ---------- hoje ---------- */
  const peso = l => l.semExtrato ? -1 : (l.ddaHoje ? 1000 : 0) + (l.ddaVenc || 0) * 10 + (l.atraso >= 7 ? 5 : 0) + (l.pend ? 1 : 0);

  function textoHoje(l, data) {
    return [`*${l.nome}* — ${br(data)}`, `Saldo ${reais(l.saldo)} (extrato de ${dm(l.ultimoDia)})`,
      `Entrou ${reais(l.ent)} · saiu ${reais(l.sai)}`,
      l.ddaHoje ? `• ${l.ddaHoje} boleto(s) vencem hoje` : '', l.ddaVenc ? `• ${l.ddaVenc} boleto(s) vencido(s) em aberto` : '',
      l.ddaSemana ? `• ${l.ddaSemana} a vencer na semana` : '', l.pend ? `• ${l.pend} linha(s) do extrato por confirmar` : '',
      l.atraso >= 2 ? `• Extrato parado há ${l.atraso} dias` : ''].filter(Boolean).join('\n');
  }
  const botao = chave => `<button class="ges-copia" data-copia="${esc(chave)}">📋 Copiar</button>`;

  function lojaHoje(l, data) {
    if (!l.semExtrato) textos[l.loja] = textoHoje(l, data);
    if (l.semExtrato) return `<div class="ges-card"><div class="ges-top"><b>${esc(l.nome)}</b>${chip('sem extrato')}</div></div>`;
    const cor = l.ddaHoje || l.ddaVenc ? 'urg' : l.atraso >= 2 || l.pend ? 'aten' : 'ok';
    const chips = [
      l.ddaHoje ? chip(`<b>${l.ddaHoje}</b> vence hoje`, 'cheio') : '',
      l.ddaVenc ? chip(`<b>${l.ddaVenc}</b> vencido(s)`, 'urg') : '',
      l.ddaSemana ? chip(`<b>${l.ddaSemana}</b> na semana`) : '',
      l.pend ? chip(`<b>${l.pend}</b> a confirmar`, 'aten') : '',
      l.atraso >= 2 ? chip(`extrato parado há <b>${l.atraso}</b> dias`, 'aten') : ''
    ].join('');
    return `<div class="ges-card ${cor}">
      <div class="ges-top"><b>${esc(l.nome)}</b><span class="ges-saldo">${reais(l.saldo)}</span></div>
      <div class="ges-sub"><span>${dm(l.ultimoDia)} · <i class="mais">+ ${reais(l.ent)}</i> <i class="menos">− ${reais(l.sai)}</i></span><span>saldo</span></div>
      <div class="ges-chips">${chips || chip('em dia', 'ok')}</div>${botao(l.loja)}</div>`;
  }

  function contasAPagar(d) {
    if (!d.contas) return '<p class="hint">Contas a pagar: a Central não respondeu essa lista.</p>';
    if (!d.contas.length) return '<p class="hint">Tela Contas a pagar da Central: nada em aberto. Os boletos acima vêm do DDA.</p>';
    const nome = id => (d.lojas.find(l => l.loja === id) || {}).nome || id;
    return `<details class="ges-mais"><summary>${d.contas.length} conta(s) a pagar · ${reais(d.contas.reduce((s, c) => s + c.valor, 0))}</summary>
      <ul class="ges-res">${d.contas.map(c => `<li>${br(c.venc)}${c.venc < d.data ? ' ⚠️' : ''} · ${esc(nome(c.loja))} · ${esc(c.fav)} · ${reais(c.valor)}</li>`).join('')}</ul></details>`;
  }

  function telaHoje(d) {
    aviso = d.texto;
    const com = d.lojas.filter(l => !l.semExtrato), soma = k => com.reduce((s, l) => s + (l[k] || 0), 0);
    return `<p class="ges-data">Hoje, ${br(d.data)}</p>
      <div class="ges-kpis">
        ${kpi('Saldo das lojas', curto(soma('saldo')))}
        ${kpi('Boletos vencem hoje', soma('ddaHoje'), soma('ddaHoje') ? 'urg' : '')}
        ${kpi('Vencidos em aberto', soma('ddaVenc'), soma('ddaVenc') ? 'urg' : '')}
        ${kpi('Linhas a confirmar', soma('pend'), soma('pend') ? 'aten' : '')}
      </div>
      <div class="ges-grade">${[...d.lojas].sort((a, b) => peso(b) - peso(a)).map(l => lojaHoje(l, d.data)).join('')}</div>
      ${contasAPagar(d)}`;
  }

  /* ---------- fechamento do mês ---------- */
  function lojaMes(l) {
    const [rotulo, cor] = ST[l.status] || [l.status, ''];
    const v = l.pdv;                              // vendas do PDV, quando há
    const coberto = v ? v.coberto : l.coberto;
    const largura = v || (l.recebido && l.faturado != null) ? Math.min(100, Math.max(2, coberto)) : 0;
    const situacao = v ? chip(`com nota <b>${String(v.coberto).replace('.', ',')}%</b> das vendas`, v.coberto < 90 ? 'urg' : 'ok')
      : l.status === 'sem fechamento' || !l.recebido ? ''
      : l.faturado == null ? chip(l.cadastrada ? 'sem XML de venda' : 'empresa não cadastrada', 'urg')
        : l.falta ? chip(`notas cobrem <b>${String(l.coberto).replace('.', ',')}%</b>`, 'urg') : chip('notas conferem', 'ok');
    const canais = l.canais || [], ressalvas = l.ressalvas || [];
    textos[l.loja] = [`*${nomeCurto(l.nome)}* — fechamento ${br(mes)} (${rotulo.toLowerCase()})`,
      v ? `Vendido no PDV ${reais(v.vendido)} · com nota ${reais(v.comNota)}` : '',
      l.recebido ? `Recebido ${reais(l.recebido)}` : '', v ? '' : l.faturado != null ? `Notas de venda ${reais(l.faturado)}` : l.recebido ? 'Notas de venda: sem XML' : '',
      l.das != null ? `Guia DAS ${reais(l.das)}` : '', l.saldoFim != null ? `Saldo final ${reais(l.saldoFim)}` : ''].filter(Boolean).join('\n');
    return `<div class="ges-card ${(v ? v.coberto < 90 : l.falta || (l.recebido && l.faturado == null)) ? 'urg' : cor}">
      <div class="ges-top"><b>${esc(nomeCurto(l.nome))}</b>${chip(esc(rotulo), cor)}</div>
      ${l.recebido || v ? `<div class="ges-par">${v ? `<div><small>Vendido no PDV</small><b>${curto(v.vendido)}</b></div>` : ''}<div><small>Recebido</small><b>${curto(l.recebido)}</b></div>
        <div><small>${v ? 'Com nota' : 'Notas aqui'}</small><b>${curto(v ? v.comNota : l.faturado)}</b></div><div><small>Guia DAS</small><b>${reais(l.das)}</b></div></div>
        <div class="ges-barra"><i style="width:${largura}%"></i></div>` : ''}
      <div class="ges-chips">${situacao}${l.saldoFim != null ? chip('saldo final ' + curto(l.saldoFim)) : ''}</div>
      ${canais.length || ressalvas.length ? `<details class="ges-mais" open><summary>Detalhes${ressalvas.length ? ` · ${ressalvas.length} ressalva(s)` : ''}</summary>
        ${canais.map(c => `<div class="ges-linha"><span>${esc(c.nome)}</span><b>${reais(c.valor)}</b></div>`).join('')}
        <ul class="ges-res">${ressalvas.map(r => `<li>${esc(r)}</li>`).join('')}</ul></details>` : ''}
      ${botao(l.loja)}
    </div>`;
  }

  const telaMes = d => `<div class="ges-botoes"><select id="ges-mes" class="ent-sel">${d.meses.map(m => `<option value="${m}" ${m === d.mes ? 'selected' : ''}>${br(m)}</option>`).join('')}</select>
    <button class="btn primary" id="ges-analisar">🧠 Análise dos setores</button></div>
    <div id="ges-analise" class="ges-analise"></div>
    <div class="ges-grade">${d.lojas.map(lojaMes).join('')}</div>`;

  /* ---------- painel grande sobre o escritório ---------- */
  const painel = document.createElement('section');
  painel.id = 'ges-painel';
  painel.className = 'hidden';
  $('#stage').appendChild(painel);

  /** começa logo abaixo da faixa dos agentes, que continua visível */
  function posicionar() {
    const faixa = $('#deptpills');
    painel.style.top = (faixa && faixa.offsetHeight ? faixa.offsetTop + faixa.offsetHeight + 8 : 8) + 'px';
  }
  const fechar = () => painel.classList.add('hidden');

  async function carregar() {
    const este = ++pedido;
    painel.classList.remove('hidden');
    posicionar();
    painel.innerHTML = `<header><h2>Gestão das lojas</h2>
        <div class="ges-abas"><button data-vista="hoje" class="${vista === 'hoje' ? 'on' : ''}">Hoje</button>
          <button data-vista="mes" class="${vista === 'mes' ? 'on' : ''}">Fechamento do mês</button></div>
        <span class="ges-acoes">${vista === 'hoje' ? '<button class="btn primary" id="ges-copiar">📋 Copiar aviso do dia</button>' : ''}
          <a class="btn" href="${CENTRAL}" target="_blank" rel="noopener">🏬 Abrir a Central</a>
          <button class="btn" data-fechar title="Fechar (Esc)">✕</button></span></header>
      <p class="hint" id="ges-copiado"></p>
      <div id="ges-corpo"><p class="hint">Lendo a Central de Lojas…</p></div>`;
    const d = await api(vista === 'hoje' ? '/api/gestao/hoje' : '/api/gestao?mes=' + mes);
    if (este !== pedido) return;               // o usuário já trocou de tela
    if (d.ok && vista === 'mes') mes = d.mes;
    $('#ges-corpo').innerHTML = !d.ok ? erro(d.motivo) : (vista === 'hoje' ? telaHoje(d) : telaMes(d)) +
      '<p class="hint">Só leitura: nada é alterado na Central de Lojas.</p>';
  }

  async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); $('#ges-copiado').textContent = '✅ Copiado. Cole na conversa.'; }
    catch (x) { $('#ges-copiado').textContent = 'O navegador não deixou copiar.'; }
  }

  $('#ges-lista').innerHTML = '<button class="btn primary wide" id="ges-abrir">⛶ Abrir o painel das lojas</button><p class="hint">O painel abre no meio da tela. Esc fecha.</p>';
  $('#ges-abrir').addEventListener('click', carregar);
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => t.dataset.tab === 'gestao' ? carregar() : fechar()));
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal').classList.contains('hidden')) fechar(); });
  addEventListener('resize', () => { if (!painel.classList.contains('hidden')) posicionar(); });
  painel.addEventListener('change', e => { if (e.target.id === 'ges-mes') { mes = e.target.value; carregar(); } });
  painel.addEventListener('click', async e => {
    if (e.target.closest('[data-fechar]')) return fechar();
    const v = e.target.closest('[data-vista]');
    if (v) { vista = v.dataset.vista; carregar(); return; }
    const c = e.target.closest('[data-copia]');
    if (c) return copiar(textos[c.dataset.copia] || '');
    if (e.target.closest('#ges-copiar')) return copiar(aviso);
    const b = e.target.closest('#ges-analisar');
    if (!b) return;
    const alvo = $('#ges-analise');
    b.disabled = true;
    alvo.textContent = 'Analisando…';
    const r = await api('/api/gestao/analise?mes=' + mes);
    b.disabled = false;
    alvo.innerHTML = r.ok ? esc(r.texto).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') : erro(r.motivo);
  });
})();
