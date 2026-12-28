/* ===========================================================
   gestao.js (tela) — aba Gestão: o dia e o mês de cada loja.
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

  async function api(url) {
    try { return await (await fetch(url)).json(); }
    catch (e) { return { ok: false, motivo: 'o escritório não respondeu' }; }
  }
  const erro = m => `<p class="hint" style="color:var(--warn)">${esc(m || 'reinicie o escritório')}</p>`;
  const chip = (texto, tipo) => `<span class="ges-chip ${tipo || ''}">${texto}</span>`;
  const kpi = (rotulo, valor, tipo) => `<div class="ges-kpi ${tipo || ''}"><small>${rotulo}</small><b>${valor}</b></div>`;

  /* ---------- hoje ---------- */
  const peso = l => l.semExtrato ? -1 : (l.ddaHoje ? 1000 : 0) + (l.ddaVenc || 0) * 10 + (l.atraso >= 7 ? 5 : 0) + (l.pend ? 1 : 0);

  function lojaHoje(l) {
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
      <div class="ges-chips">${chips || chip('em dia', 'ok')}</div></div>`;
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
      <div class="ges-botoes"><button class="btn primary" id="ges-copiar">📋 Copiar aviso</button>
        <a class="btn" href="${CENTRAL}" target="_blank" rel="noopener">🏬 Abrir a Central</a></div>
      <p class="hint" id="ges-copiado"></p>
      ${[...d.lojas].sort((a, b) => peso(b) - peso(a)).map(lojaHoje).join('')}
      ${contasAPagar(d)}`;
  }

  /* ---------- fechamento do mês ---------- */
  function lojaMes(l) {
    const [rotulo, cor] = ST[l.status] || [l.status, ''];
    const largura = l.recebido && l.faturado != null ? Math.min(100, Math.max(2, l.coberto)) : 0;
    const situacao = l.status === 'sem fechamento' || !l.recebido ? ''
      : l.faturado == null ? chip(l.cadastrada ? 'sem XML de venda' : 'empresa não cadastrada', 'urg')
        : l.falta ? chip(`notas cobrem <b>${String(l.coberto).replace('.', ',')}%</b>`, 'urg') : chip('notas conferem', 'ok');
    const canais = l.canais || [], ressalvas = l.ressalvas || [];
    return `<div class="ges-card ${l.falta || (l.recebido && l.faturado == null) ? 'urg' : cor}">
      <div class="ges-top"><b>${esc(nomeCurto(l.nome))}</b>${chip(esc(rotulo), cor)}</div>
      ${l.recebido ? `<div class="ges-par"><div><small>Recebido</small><b>${curto(l.recebido)}</b></div>
        <div><small>Notas aqui</small><b>${curto(l.faturado)}</b></div><div><small>Guia DAS</small><b>${reais(l.das)}</b></div></div>
        <div class="ges-barra"><i style="width:${largura}%"></i></div>` : ''}
      <div class="ges-chips">${situacao}${l.saldoFim != null ? chip('saldo final ' + curto(l.saldoFim)) : ''}</div>
      ${canais.length || ressalvas.length ? `<details class="ges-mais"><summary>Detalhes${ressalvas.length ? ` · ${ressalvas.length} ressalva(s)` : ''}</summary>
        ${canais.map(c => `<div class="ges-linha"><span>${esc(c.nome)}</span><b>${reais(c.valor)}</b></div>`).join('')}
        <ul class="ges-res">${ressalvas.map(r => `<li>${esc(r)}</li>`).join('')}</ul></details>` : ''}
    </div>`;
  }

  const telaMes = d => `<select id="ges-mes" class="ent-sel">${d.meses.map(m => `<option value="${m}" ${m === d.mes ? 'selected' : ''}>${br(m)}</option>`).join('')}</select>
    <button class="btn primary wide" id="ges-analisar">🧠 Análise dos setores</button>
    <div id="ges-analise" class="ges-analise"></div>
    ${d.lojas.map(lojaMes).join('')}`;

  async function carregar() {
    const este = ++pedido;
    $('#ges-lista').innerHTML = `<div class="ges-abas"><button data-vista="hoje" class="${vista === 'hoje' ? 'on' : ''}">Hoje</button>
      <button data-vista="mes" class="${vista === 'mes' ? 'on' : ''}">Fechamento do mês</button></div>
      <div id="ges-corpo"><p class="hint">Lendo a Central de Lojas…</p></div>`;
    const d = await api(vista === 'hoje' ? '/api/gestao/hoje' : '/api/gestao?mes=' + mes);
    if (este !== pedido) return;               // o usuário já trocou de tela
    if (d.ok && vista === 'mes') mes = d.mes;
    $('#ges-corpo').innerHTML = !d.ok ? erro(d.motivo) : (vista === 'hoje' ? telaHoje(d) : telaMes(d)) +
      '<p class="hint">Só leitura: nada é alterado na Central de Lojas.</p>';
  }

  $('.tab[data-tab="gestao"]').addEventListener('click', carregar);
  $('#ges-lista').addEventListener('change', e => { if (e.target.id === 'ges-mes') { mes = e.target.value; carregar(); } });
  $('#ges-lista').addEventListener('click', async e => {
    const v = e.target.closest('[data-vista]');
    if (v) { vista = v.dataset.vista; carregar(); return; }
    if (e.target.closest('#ges-copiar')) {
      try { await navigator.clipboard.writeText(aviso); $('#ges-copiado').textContent = 'Copiado. Cole no grupo.'; }
      catch (x) { $('#ges-copiado').textContent = 'O navegador não deixou copiar.'; }
      return;
    }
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
