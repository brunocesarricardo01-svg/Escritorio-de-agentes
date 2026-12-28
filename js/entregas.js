/* ===========================================================
   entregas.js (tela) — aba Entregas: o que o contador publicou
   no Nibo, o que vence, RH e a comparação com a nossa apuração.
   =========================================================== */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reais = v => v == null ? 'valor não informado' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const data = v => v ? v.slice(0, 10).split('-').reverse().join('/') : '';
  const hoje = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  let d = null, cnpj = '', ver = 'atencao';

  async function api(metodo) {
    try {
      const r = await fetch('/api/entregas' + (metodo ? '/atualizar' : ''), { method: metodo || 'GET' });
      return await r.json();
    } catch (e) { return { ok: false, motivo: 'o escritório não respondeu' }; }
  }

  const abertos = e => e.docs.filter(x => x.pagar && !x.pago);
  const emDias = v => Math.round((Date.parse(v) - Date.parse(hoje())) / 86400000);

  function linha(x) {
    const falta = x.vence ? emDias(x.vence) : null;
    const [classe, selo] = x.pago ? ['pode', 'pago']
      : !x.pagar ? ['', 'documento']
        : x.vencido ? ['nao', 'vencido']
          : falta != null && falta <= 7 ? ['falta', falta <= 0 ? 'vence hoje' : `vence em ${falta}d`] : ['', 'em aberto'];
    return `<div class="ent ${classe}"><div><b>${esc(x.nome)}</b><small>${esc(x.competencia)}${x.vence ? ' · vence ' + data(x.vence) : ''}</small></div>
      <div class="ent-v">${x.pagar ? esc(reais(x.valor)) : ''}<span>${selo}</span></div></div>`;
  }

  function pintar() {
    const alvo = $('#ent-lista');
    if (!d.ok) { alvo.innerHTML = `<p class="hint" style="color:var(--warn)">${esc(d.motivo || 'reinicie o escritório')}</p>`; return; }
    const botao = `<button class="btn wide" id="ent-atualizar" ${d.atualizando ? 'disabled' : ''}>${d.atualizando ? 'Lendo o Nibo…' : '⟳ Atualizar do Nibo'}</button>`;
    const aviso = d.erro ? `<p class="hint" style="color:var(--warn)">${esc(d.erro)}</p>` : '';
    if (!d.empresas.length) { alvo.innerHTML = aviso + '<p class="hint">Ainda não li o Nibo.</p>' + botao; return; }

    if (!d.empresas.some(e => e.cnpj === cnpj)) cnpj = d.empresas[0].cnpj;
    const e = d.empresas.find(x => x.cnpj === cnpj);
    const venc = abertos(e).filter(x => x.vencido), perto = abertos(e).filter(x => !x.vencido && x.vence && emDias(x.vence) <= 7);
    const porData = (a, b) => (a.vence || '9').localeCompare(b.vence || '9');
    const lista = ver === 'atencao' ? abertos(e).sort(porData)
      : ver === 'rh' ? e.docs.filter(x => /pessoal/i.test(x.setor)) : e.docs;

    alvo.innerHTML = `${aviso}
      <select id="ent-emp" class="ent-sel">${d.empresas.map(x => `<option value="${esc(x.cnpj)}" ${x.cnpj === cnpj ? 'selected' : ''}>${esc(x.nome)}${
        abertos(x).some(y => y.vencido) ? ' ⚠' : ''}</option>`).join('')}</select>
      <div class="ent-num"><div class="nao"><b>${venc.length}</b>vencidos</div><div class="falta"><b>${perto.length}</b>em 7 dias</div><div><b>${abertos(e).length}</b>em aberto</div></div>
      ${e.comparacao.length ? `<h4>DAS: contador × escritório</h4>${e.comparacao.map(c => `<div class="ent"><div><b>${esc(c.mes.split('-').reverse().join('/'))}</b>
        <small>${c.nosso == null ? esc(c.motivo) + (c.implicita ? ` · a guia equivale a ${String(c.implicita).replace('.', ',')}% das vendas` : '') : 'diferença ' + esc(reais(Math.round((c.nosso - c.contador) * 100) / 100))}</small></div>
        <div class="ent-v">${esc(reais(c.contador))}<span>nosso: ${c.nosso == null ? '—' : esc(reais(c.nosso))}</span></div></div>`).join('')}` : ''}
      <div class="filterbar">${[['atencao', 'a pagar'], ['rh', 'RH'], ['todos', 'todos']].map(([v, n]) =>
        `<button class="chip ${v === ver ? 'active' : ''}" data-ver="${v}">${n}</button>`).join('')}</div>
      ${lista.map(linha).join('') || '<p class="hint">Nada aqui.</p>'}
      ${e.incompleta || !e.lida ? '<p class="hint">Lista incompleta: confira no Nibo.</p>' : ''}
      ${botao}
      <p class="hint">${esc(e.contador || '')} · lido em ${new Date(d.quando).toLocaleString('pt-BR')}. Somente leitura: pagar e dar baixa é no Nibo.</p>`;
  }

  async function carregar() {
    d = await api();
    pintar();
    if (d.atualizando) setTimeout(carregar, 4000);
  }

  $('.tab[data-tab="entregas"]').addEventListener('click', carregar);
  $('#ent-lista').addEventListener('click', async ev => {
    if (ev.target.id === 'ent-atualizar') {
      await api('POST');
      return carregar();
    }
    const v = ev.target.dataset.ver;
    if (v) { ver = v; pintar(); }
  });
  $('#ent-lista').addEventListener('change', ev => { if (ev.target.id === 'ent-emp') { cnpj = ev.target.value; pintar(); } });
})();
