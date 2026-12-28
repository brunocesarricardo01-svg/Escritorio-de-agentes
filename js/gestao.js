/* ===========================================================
   gestao.js (tela) — aba Gestão: o mês de cada loja.
   =========================================================== */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reais = v => v == null ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const br = m => m.split('-').reverse().join('/');
  const ST = { fechado: 'Fechado', fechado_ressalvas: 'Fechado com ressalvas', pendente: 'Pendente', 'sem fechamento': 'Sem fechamento' };
  let mes = '';

  async function api(url) {
    try { return await (await fetch(url)).json(); }
    catch (e) { return { ok: false, motivo: 'o escritório não respondeu' }; }
  }

  function loja(l) {
    return `<div class="hcard">
      <div class="top"><div class="emo">🏬</div><div class="nm">${esc(l.nome)}</div></div>
      <p class="desc">${esc(ST[l.status] || l.status)}${l.saldoFim != null ? ' · saldo final ' + reais(l.saldoFim) : ''}</p>
      ${l.status === 'sem fechamento' ? '' : `<div class="ges-par"><div><small>Recebido</small><b>${reais(l.recebido)}</b></div>
        <div><small>Notas aqui</small><b>${reais(l.faturado)}</b></div><div><small>DAS contador</small><b>${reais(l.das)}</b></div></div>`}
      ${l.falta ? `<p class="rh-alerta">⚠️ As notas cobrem ${String(l.coberto).replace('.', ',')}% do recebido. Conferir ${reais(l.falta)}.</p>` : ''}
      ${l.recebido && l.faturado == null ? `<p class="rh-alerta">⚠️ ${l.cadastrada ? 'Sem XML de venda deste mês.' : 'Empresa não cadastrada no escritório: sem XML para comparar.'}</p>` : ''}
      ${l.canais && l.canais.length ? `<p class="desc">${l.canais.map(c => `${esc(c.nome)} ${reais(c.valor)}`).join(' · ')}</p>` : ''}
      ${l.ressalvas && l.ressalvas.length ? `<details><summary>${l.ressalvas.length} ressalva(s)</summary><ul class="ges-res">${l.ressalvas.map(r => `<li>${esc(r)}</li>`).join('')}</ul></details>` : ''}
    </div>`;
  }

  let aviso = '';
  const CENTRAL = 'https://script.google.com/macros/s/AKfycbx4rJdGb84cmT7u4WvvFbP3YcBdTkN0jXQ9gntPU-zK32-ZkA12_wJFzR5Xj8nsI2JC/exec';
  function contasAPagar(d) {
    if (!d.contas) return '<p class="hint">Contas a pagar: falta publicar essa leitura na Central.</p>';
    if (!d.contas.length) return '<p class="hint">Contas a pagar: nada em aberto.</p>';
    const nome = id => (d.lojas.find(l => l.loja === id) || {}).nome || id;
    return `<details><summary>${d.contas.length} conta(s) a pagar em aberto · ${reais(d.contas.reduce((s, c) => s + c.valor, 0))}</summary>
      <ul class="ges-res">${d.contas.map(c => `<li>${br(c.venc)}${c.venc < d.data ? ' ⚠️' : ''} · ${esc(nome(c.loja))} · ${esc(c.fav)} · ${reais(c.valor)}</li>`).join('')}</ul></details>`;
  }
  async function hoje() {
    const d = await api('/api/gestao/hoje');
    const alvo = $('#ges-hoje');
    if (!alvo) return;
    if (!d.ok) { alvo.innerHTML = `<p class="hint" style="color:var(--warn)">${esc(d.motivo)}</p>`; return; }
    aviso = d.texto;
    alvo.innerHTML = `<h4>Hoje, ${br(d.data)}</h4>` + d.lojas.map(l => l.semExtrato
      ? `<p class="desc"><b>${esc(l.nome)}</b>: sem extrato</p>`
      : `<p class="desc"><b>${esc(l.nome)}</b> · saldo ${reais(l.saldo)} em ${br(l.ultimoDia)} · entrou ${reais(l.ent)}, saiu ${reais(l.sai)}</p>
        <p class="rh-alerta">${[l.ddaHoje ? l.ddaHoje + ' vence(m) hoje' : '', l.ddaVenc ? l.ddaVenc + ' boleto(s) vencido(s) em aberto' : '',
          l.ddaSemana ? l.ddaSemana + ' a vencer na semana' : '', l.pend ? l.pend + ' linha(s) por confirmar' : '',
          l.atraso >= 2 ? 'extrato parado há ' + l.atraso + ' dias' : ''].filter(Boolean).join(' · ')}</p>`).join('') +
      contasAPagar(d) +
      `<a class="btn wide" href="${CENTRAL}" target="_blank" rel="noopener">🏬 Abrir a Central de Lojas</a>
      <button class="btn wide" id="ges-copiar">📋 Copiar o aviso do dia</button><p class="hint" id="ges-copiado"></p>`;
  }

  async function carregar() {
    $('#ges-lista').innerHTML = '<p class="hint">Lendo a Central de Lojas…</p>';
    const d = await api('/api/gestao?mes=' + mes);
    if (!d.ok) { $('#ges-lista').innerHTML = `<p class="hint" style="color:var(--warn)">${esc(d.motivo || 'reinicie o escritório')}</p>`; return; }
    mes = d.mes;
    $('#ges-lista').innerHTML = `<div id="ges-hoje"><p class="hint">Lendo o dia…</p></div><h4>Fechamento do mês</h4>
      <select id="ges-mes" class="ent-sel">${d.meses.map(m => `<option value="${m}" ${m === mes ? 'selected' : ''}>${br(m)}</option>`).join('')}</select>
      <button class="btn primary wide" id="ges-analisar">🧠 Análise dos setores</button>
      <div id="ges-analise" class="ges-analise"></div>
      ${d.lojas.map(loja).join('')}
      <p class="hint">Só leitura: nada é alterado na Central de Lojas.</p>`;
    hoje();
  }

  $('.tab[data-tab="gestao"]').addEventListener('click', carregar);
  $('#ges-lista').addEventListener('change', e => { if (e.target.id === 'ges-mes') { mes = e.target.value; carregar(); } });
  $('#ges-lista').addEventListener('click', async e => {
    if (e.target.closest('#ges-copiar')) {
      try { await navigator.clipboard.writeText(aviso); $('#ges-copiado').textContent = 'Copiado. Cole no grupo.'; }
      catch (x) { $('#ges-copiado').textContent = 'O navegador não deixou copiar.'; }
      return;
    }
    const b = e.target.closest('#ges-analisar');
    if (!b) return;
    b.disabled = true;
    $('#ges-analise').textContent = 'Analisando…';
    const r = await api('/api/gestao/analise?mes=' + mes);
    b.disabled = false;
    if ($('#ges-analise')) $('#ges-analise').textContent = r.ok ? r.texto.replace(/\*\*/g, '') : r.motivo;
  });
})();
