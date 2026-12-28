/* ===========================================================
   rh.js (tela) — aba RH: funcionários, escala 5x2 e holerite.
   =========================================================== */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reais = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  let empresas = [], d = null, cnpj = '', mes = '2026-11';

  async function api(url, corpo) {
    try {
      const r = await fetch(url, corpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) } : undefined);
      return await r.json();
    } catch (e) { return { ok: false, motivo: 'o escritório não respondeu' }; }
  }

  async function carregar() {
    const [e, r] = await Promise.all([api('/api/empresas'), api('/api/rh?mes=' + mes)]);
    if (!r.ok || !e.ok) { $('#rh-lista').innerHTML = `<p class="hint" style="color:var(--warn)">${esc(r.motivo || 'reinicie o escritório')}</p>`; return; }
    empresas = e.empresas; d = r;
    if (!empresas.some(x => x.id === cnpj)) cnpj = (empresas.find(x => d.funcionarios.some(f => f.empresa === x.id)) || empresas[0] || {}).id || '';
    pintar();
  }

  function pintar() {
    const time = d.funcionarios.filter(f => f.empresa === cnpj);
    const ativos = time.filter(f => !f.saidaEm);
    const escala = DIAS.map((n, i) => ({ n, quem: ativos.filter(f => f.folgas.length === 2 && !f.folgas.includes(i)).length }));
    $('#rh-lista').innerHTML = `
      <select id="rh-emp" class="ent-sel">${empresas.map(x => `<option value="${esc(x.id)}" ${x.id === cnpj ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select>
      <div class="frow"><label>Folha do mês</label><input type="month" id="rh-mes" value="${esc(mes)}"></div>
      ${ativos.some(f => f.folgas.length === 2) ? `<h4>Escala 5x2: pessoas por dia</h4><div class="ent-num">${escala.map(x => `<div class="${x.quem ? '' : 'nao'}"><b>${x.quem}</b>${x.n}</div>`).join('')}</div>` : ''}
      ${time.sort((a, b) => !!a.saidaEm - !!b.saidaEm).map(f => {
        const h = f.holerite, c = f.lancamento && f.lancamento.contador;
        const dif = h && c ? Math.round((h.liquido - c) * 100) / 100 : null;
        return `<div class="hcard">
          <div class="top"><div class="emo">${f.saidaEm ? '🚪' : '🧑‍🍳'}</div><div class="nm">${esc(f.nome)}</div></div>
          <p class="desc">${esc(f.cargo)} · ${reais(f.salario)}${f.saidaEm ? ' · saiu em ' + esc(f.saidaEm.split('-').reverse().join('/')) : ''}
            ${f.jornada.semana != null ? `<br>${esc(f.entrada)} às ${esc(f.saida)} · ${String(f.jornada.semana).replace('.', ',')}h por semana` : ''}
            ${f.folgas.length ? ' · folga ' + f.folgas.map(i => DIAS[i]).join(' e ') : ''}</p>
          ${f.saidaEm ? '' : f.jornada.alertas.map(a => `<p class="rh-alerta">⚠️ ${esc(a)}</p>`).join('')}
          ${h ? `<p class="rh-liq">Líquido ${reais(h.liquido)}${c ? (Math.abs(dif) < 0.01 ? ' · ✅ igual ao contador' : ` · ⚠️ contador ${reais(c)}`) : ''}</p>` : ''}
          <div class="rh-botoes"><button class="btn" data-hol="${esc(f.id)}">Holerite</button><button class="btn" data-fic="${esc(f.id)}">Cadastro</button></div>
        </div>`;
      }).join('') || '<p class="hint">Nenhum funcionário nesta empresa.</p>'}
      <button class="btn wide" data-fic="">＋ Novo funcionário</button>`;
  }

  const abrirModal = html => { $('#modal-body').innerHTML = html; $('#modal').classList.remove('hidden'); };
  const fechar = () => $('#modal').classList.add('hidden');
  const campo = (id, rotulo, valor, tipo = 'text') =>
    `<div class="frow"><label>${rotulo}</label><input id="${id}" type="${tipo}" value="${esc(valor)}" autocomplete="off"></div>`;

  function ficha(f) {
    f = f || { folgas: [] };
    const campos = [['nome', 'Nome'], ['cpf', 'CPF'], ['cargo', 'Cargo'], ['cbo', 'CBO'], ['salario', 'Salário base'],
      ['admissao', 'Admissão', 'date'], ['saidaEm', 'Saída (se desligado)', 'date'], ['entrada', 'Entrada', 'time'],
      ['intervaloIni', 'Início do intervalo', 'time'], ['intervaloFim', 'Fim do intervalo', 'time'], ['saida', 'Saída do dia', 'time']];
    abrirModal(`<h2>${f.id ? esc(f.nome) : 'Novo funcionário'}</h2>
      ${campos.map(([k, n, t]) => campo('rh-' + k, n, f[k] || '', t)).join('')}
      <div class="frow"><label>Folgas (2 dias)</label><div>${DIAS.map((n, i) =>
        `<label class="rh-dia"><input type="checkbox" data-folga="${i}" ${f.folgas.includes(i) ? 'checked' : ''}>${n}</label>`).join('')}</div></div>
      <p class="hint" id="rh-erro" style="color:var(--warn)"></p>
      <button class="btn primary wide" id="rh-salvar">Salvar</button>`);
    $('#rh-salvar').onclick = async () => {
      const b = { id: f.id, empresa: cnpj, folgas: [...document.querySelectorAll('[data-folga]:checked')].map(x => +x.dataset.folga) };
      for (const [k] of campos) b[k] = $('#rh-' + k).value;
      const r = await api('/api/rh/salvar', b);
      if (!r.ok) return void ($('#rh-erro').textContent = r.motivo);
      fechar(); carregar();
    };
  }

  function holerite(f) {
    const l = f.lancamento || { vt: true };
    const h = f.holerite;
    const campos = [['he80', 'Horas extras 80%'], ['he100', 'Horas extras 100%'], ['noturnas', 'Horas noturnas'], ['faltas', 'Faltas (horas)'],
      ['va', 'Vale alimentação (R$)'], ['vr', 'Desconto refeição (R$)'], ['adiantamento', 'Adiantamento pago (R$)'], ['contador', 'Líquido do contador (R$)']];
    const linhas = (t, x) => x.map(i => `<tr><td>${esc(i.nome)}</td><td>${i.ref === '' ? '' : esc(String(i.ref).replace('.', ','))}</td><td>${t === 'p' ? reais(i.valor) : ''}</td><td>${t === 'd' ? reais(i.valor) : ''}</td></tr>`).join('');
    abrirModal(`<h2>${esc(f.nome)}</h2><p class="hint">Holerite de ${esc(mes.split('-').reverse().join('/'))}</p>
      ${h ? `<table class="rh-hol"><tr><th>Descrição</th><th>Ref.</th><th>Vencimentos</th><th>Descontos</th></tr>
        ${linhas('p', h.proventos)}${linhas('d', h.descontos)}
        <tr class="tot"><td>Totais</td><td></td><td>${reais(h.vencimentos)}</td><td>${reais(h.totalDescontos)}</td></tr></table>
        <p class="rh-liq">Líquido ${reais(h.liquido)} · INSS base ${reais(h.baseInss)} · FGTS ${reais(h.fgts)}</p>
        ${h.aviso ? `<p class="rh-alerta">⚠️ ${esc(h.aviso)}</p>` : ''}
        <button class="btn wide" id="rh-imprimir">🖨 Imprimir</button>` : ''}
      <h4>Lançamentos do mês</h4>
      ${campos.map(([k, n]) => campo('rh-' + k, n, l[k] || '', 'number')).join('')}
      <label class="opt"><input type="checkbox" id="rh-vt" ${l.vt !== false ? 'checked' : ''}> Descontar vale transporte (6%)</label>
      <p class="hint" id="rh-erro" style="color:var(--warn)"></p>
      <button class="btn primary wide" id="rh-calcular">Calcular e salvar</button>`);
    if (h) $('#rh-imprimir').onclick = () => {
      const j = window.open('', '_blank');
      if (!j) return void ($('#rh-erro').textContent = 'o navegador bloqueou a janela de impressão');
      j.document.write(`<title>Holerite</title><style>body{font:13px sans-serif;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #999;padding:4px 6px;text-align:left}button{display:none}</style>
        <h3>${esc((empresas.find(x => x.id === cnpj) || {}).nome)}</h3><p>${esc(f.nome)} · ${esc(f.cargo)} · ${esc(mes.split('-').reverse().join('/'))}</p>
        ${document.querySelector('.rh-hol').outerHTML}<h3>Líquido ${reais(h.liquido)}</h3><p>FGTS do mês: ${reais(h.fgts)}</p><br><p>Assinatura: ______________________</p>`);
      j.document.close(); j.print();
    };
    $('#rh-calcular').onclick = async () => {
      const b = { id: f.id, mes, vt: $('#rh-vt').checked };
      for (const [k] of campos) b[k] = $('#rh-' + k).value;
      const r = await api('/api/rh/lancar', b);
      if (!r.ok) return void ($('#rh-erro').textContent = r.motivo);
      await carregar();
      holerite(d.funcionarios.find(x => x.id === f.id));
    };
  }

  $('.tab[data-tab="rh"]').addEventListener('click', carregar);
  $('#rh-lista').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.hol) holerite(d.funcionarios.find(x => x.id === b.dataset.hol));
    else if (b.dataset.fic != null) ficha(d.funcionarios.find(x => x.id === b.dataset.fic));
  });
  $('#rh-lista').addEventListener('change', e => {
    if (e.target.id === 'rh-emp') { cnpj = e.target.value; pintar(); }
    if (e.target.id === 'rh-mes' && e.target.value) { mes = e.target.value; carregar(); }
  });
})();
