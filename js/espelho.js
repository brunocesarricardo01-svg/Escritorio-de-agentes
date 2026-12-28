/* ===========================================================
   espelho.js (tela) — o ano mês a mês e a prévia da guia.
   =========================================================== */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reais = v => v == null ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const br = m => m.split('-').reverse().join('/');
  let cnpj = '', d = null;

  async function api(url, corpo) {
    try {
      const r = await fetch(url, corpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) } : undefined);
      return await r.json();
    } catch (e) { return { ok: false, motivo: 'o escritório não respondeu' }; }
  }

  async function abrir(id, aviso) {
    cnpj = id;
    $('#modal-body').innerHTML = '<p class="hint">Montando o ano…</p>';
    $('#modal').classList.remove('hidden');
    d = await api('/api/espelho/' + id);
    if (!d.ok) { $('#modal-body').innerHTML = `<p class="hint" style="color:var(--warn)">${esc(d.motivo || 'reinicie o escritório')}</p>`; return; }
    const linhas = d.meses.filter(m => m.vendas || m.contador != null || m.compras);
    $('#modal-body').innerHTML = `<h2>Espelho ${d.ano}</h2><p class="hint">${esc(d.empresa)} · clique no mês para ver a prévia da guia</p>
      <div class="esp-rola"><table class="esp"><tr><th>Mês</th><th>Vendas</th><th>Nosso DAS</th><th>Contador</th><th>Situação</th></tr>
      ${linhas.map(m => `<tr data-mes="${m.mes}"><td>${br(m.mes)}</td><td>${m.vendas ? reais(m.receita) : '—'}</td><td>${reais(m.nosso)}</td><td>${reais(m.contador)}</td>
        <td class="${esc(m.situacao)}">${esc(m.situacao)}</td></tr>`).join('') || '<tr><td colspan="5">Sem notas nem guias neste ano.</td></tr>'}</table></div>
      <div id="esp-guia"></div>
      <h4>XML do ano</h4>
      <p class="hint">Coloque os XML ou ZIP (de qualquer empresa) nesta pasta e clique em importar:<br><code>${esc(d.entrada)}</code></p>
      <button class="btn primary wide" id="esp-importar">⬇ Importar a pasta</button>
      <p class="hint" id="esp-aviso">${esc(aviso || '')}</p>`;
    $('#esp-importar').onclick = async () => {
      $('#esp-aviso').textContent = 'Importando…';
      const r = await api('/api/espelho/importar', {});
      if (!r.ok) return void ($('#esp-aviso').textContent = r.motivo);
      abrir(cnpj, `${r.arquivos} arquivo(s): ${r.vendas} venda(s) e ${r.compras} compra(s).` +
        (r.semDono.length ? ` Não reconhecidos: ${r.semDono.join(', ')}` : ''));
    };
    $('.esp').onclick = e => { const tr = e.target.closest('tr[data-mes]'); if (tr) guia(d.meses.find(m => m.mes === tr.dataset.mes)); };
  }

  function guia(m) {
    $('#esp-guia').innerHTML = `<h4>Prévia da guia ${br(m.mes)}</h4>
      ${m.composicao.length ? `<table class="esp"><tr><th>Tributo</th><th>Valor</th></tr>
        ${m.composicao.map(x => `<tr><td>${x.codigo} ${esc(x.nome)}</td><td>${reais(x.valor)}</td></tr>`).join('')}
        <tr><td><b>Total</b></td><td><b>${reais(m.nosso)}</b></td></tr></table>
        <p class="hint">Vence em ${br(m.vence)} · alíquota efetiva ${String(m.aliquota).replace('.', ',')}% · RBT12 ${reais(m.rbt12)} (${esc(m.origem)}).
        ${m.diferenca != null ? `Diferença para o contador: ${reais(m.diferenca)}.` : ''}<br><b>Prévia de conferência, não serve para pagar.</b> A guia oficial sai do PGDAS-D.</p>`
        : `<p class="hint">${m.vendas ? 'Informe a receita dos 12 meses anteriores (RBT12).' : 'Faltam os XML de venda deste mês.'}</p>`}
      <div class="frow"><label>RBT12 deste mês (extrato do PGDAS-D)</label><input id="esp-rbt" value="${m.origem === 'informado' || m.origem.startsWith('estimado') ? m.rbt12 : ''}" inputmode="decimal"></div>
      <button class="btn wide" id="esp-salvar">Salvar RBT12</button>`;
    $('#esp-salvar').onclick = async () => {
      const r = await api('/api/espelho/' + cnpj, { mes: m.mes, rbt12: $('#esp-rbt').value });
      if (!r.ok) return void ($('#esp-aviso').textContent = r.motivo);
      await abrir(cnpj);
      guia(d.meses.find(x => x.mes === m.mes));
    };
    $('#esp-guia').scrollIntoView({ block: 'nearest' });
  }

  $('#emp-lista').addEventListener('click', e => { const b = e.target.closest('[data-espelho]'); if (b) abrir(b.dataset.espelho); });
})();
