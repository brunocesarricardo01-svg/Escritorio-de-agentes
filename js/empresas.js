/* ===========================================================
   empresas.js (tela) — aba Empresas: pasta, XML, apuração,
   certificado e busca de notas. A lógica fica no servidor.
   =========================================================== */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reais = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  let lista = [];

  async function api(rota, metodo, corpo) {
    try {
      const r = await fetch('/api/empresas' + rota, {
        method: metodo || 'GET', headers: { 'Content-Type': 'application/json' },
        body: corpo ? JSON.stringify(corpo) : undefined
      });
      return await r.json();
    } catch (e) { return { ok: false, motivo: 'o escritório não respondeu' }; }
  }
  const lerArquivo = f => new Promise((ok, erro) => {
    const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = erro; r.readAsDataURL(f);
  });

  async function carregar() {
    const d = await api('');
    if (!d.ok) { $('#emp-lista').innerHTML = `<p class="hint" style="color:var(--warn)">${esc(d.motivo || 'reinicie o escritório')}</p>`; return; }
    lista = d.empresas;
    $('#emp-lista').innerHTML = lista.map(e => `
      <div class="hcard">
        <div class="top"><div class="emo">🏢</div><div class="nm">${esc(e.nome)}</div></div>
        <p class="desc">CNPJ ${esc(e.cnpj)} · ${esc(e.regime || 'regime a informar')} · ${e.temCert ? '🔐 certificado ok' : 'sem certificado'}${e.auto ? ' · busca automática' : ''}</p>
        <button class="btn primary wide" data-abrir="${esc(e.id)}">Abrir rotina fiscal</button>
        <button class="btn wide" data-espelho="${esc(e.id)}">📆 Espelho do ano</button>
      </div>`).join('') + '<button class="btn wide" id="emp-nova">＋ Nova empresa</button>';
  }

  function campo(id, rotulo, valor, dica, tipo = 'text') {
    return `<div class="frow"><label>${rotulo}</label><input id="${id}" type="${tipo}" value="${esc(valor)}" placeholder="${dica}" autocomplete="off"></div>`;
  }
  const opcoes = (id, rotulo, valor, lista) =>
    `<div class="frow"><label>${rotulo}</label><select id="${id}">${lista.map(([v, n]) =>
      `<option value="${v}" ${v === valor ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`;

  function abrirModal(html) { $('#modal-body').innerHTML = html; $('#modal').classList.remove('hidden'); }

  const comMascara = c => String(c || '').replace(/\D/g, '').slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2}\.\d{3})(\d)/, '$1.$2').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2');

  function cadastro(e) {
    const novo = !e;
    e = e || {};
    const regime = novo ? '' : e.regime;
    const passo = (n, titulo, dica) => `<div class="cad-titulo"><i>${n}</i><b>${titulo}</b><small>${dica}</small></div>`;
    const solta = (id, input, aceita, ico, titulo, dica) => `<label class="cad-solta" id="${id}"><span>${ico}</span>
      <div><b id="${id}-t">${titulo}</b><small>${dica}</small></div><input type="file" id="${input}" accept="${aceita}" hidden></label>`;

    abrirModal(`<div class="cad">
      <h2>${novo ? 'Nova empresa' : 'Editar empresa'}</h2>
      ${novo ? `<section>${passo(1, 'Cartão CNPJ', 'preenche os dados sozinho')}
        ${solta('em-cartao', 'em-cartaoarq', '.pdf,.png,.jpg,.jpeg', '📄', 'Arraste o cartão CNPJ ou clique', 'PDF ou foto, até 8 MB')}
        <p class="cad-status" id="em-cartaores"></p></section>` : ''}
      <section>${passo(novo ? 2 : 1, 'Empresa', 'confira os dados')}
        <div class="cad-grade">
          <div class="inteiro">${campo('em-nome', 'Razão social', e.nome, 'como está no cartão')}</div>
          ${campo('em-cnpj', 'CNPJ', comMascara(e.cnpj), '00.000.000/0000-00')}
          ${campo('em-uf', 'UF', e.uf || 'SP', 'SP')}
        </div></section>
      <section>${passo(novo ? 3 : 2, 'Tributação', 'o cartão não informa')}
        <div class="cad-opcoes" id="em-regimes">${[['simples', 'Simples Nacional'], ['presumido', 'Lucro Presumido'], ['real', 'Lucro Real'], ['', 'Ainda não sei']]
          .map(([v, n]) => `<button type="button" data-v="${v}" class="${v === regime ? 'on' : ''}">${n}</button>`).join('')}</div>
        <input type="hidden" id="em-regime" value="${esc(regime)}">
        <div class="cad-grade ${regime === 'simples' ? '' : 'hidden'}" id="em-simples">
          ${opcoes('em-anexo', 'Anexo do Simples', e.anexo || 'I', [['I', 'I — Comércio'], ['II', 'II — Indústria'], ['III', 'III — Serviços']])}
          ${campo('em-rbt12', 'Receita dos últimos 12 meses (R$)', e.rbt12 || '', 'ex.: 600000', 'number')}
        </div></section>
      ${novo && local ? `<section>${passo(4, 'Certificado digital', 'opcional, para baixar as notas')}
        ${solta('em-certsolta', 'em-pfx', '.pfx,.p12', '🔐', 'Arraste o certificado A1 ou clique', 'arquivo .pfx ou .p12')}
        <div class="cad-senha">${campo('em-senha', 'Senha do certificado', '', 'digite a senha', 'password')}<button type="button" id="em-ver" title="Mostrar a senha">👁</button></div>
        <p class="hint">Fica só neste computador, fora da pasta que os agentes leem; a senha é cifrada pelo Windows.</p></section>` : ''}
      <details><summary>Escolher a pasta do projeto</summary>${campo('em-pasta', 'Pasta', e.pasta, 'vazio: crio em Documentos\\Empresas GFI')}</details>
      <p class="cad-status erro" id="em-erro"></p>
      <button class="btn primary wide" id="em-ok">${novo ? 'Criar empresa e pasta' : 'Salvar'}</button></div>`);

    if (!novo) $('#em-cnpj').disabled = true;
    $('#em-cnpj').addEventListener('input', ev => { ev.target.value = comMascara(ev.target.value); });
    $('#em-regimes').addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      $('#em-regimes').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      $('#em-regime').value = b.dataset.v;
      $('#em-simples').classList.toggle('hidden', b.dataset.v !== 'simples');
    });

    /** liga clique e arraste num bloco de arquivo; devolve quem foi escolhido */
    function areaDeArquivo(sel, inputSel, escolhido) {
      let arquivo = null;
      const usar = f => { if (!f) return; arquivo = f; $(sel + '-t').textContent = f.name; $(sel).classList.add('cheia'); if (escolhido) escolhido(f); };
      if ($(sel)) {
        $(inputSel).addEventListener('change', ev => usar(ev.target.files[0]));
        $(sel).addEventListener('dragover', ev => { ev.preventDefault(); $(sel).classList.add('sobre'); });
        $(sel).addEventListener('dragleave', () => $(sel).classList.remove('sobre'));
        $(sel).addEventListener('drop', ev => { ev.preventDefault(); $(sel).classList.remove('sobre'); usar(ev.dataTransfer.files[0]); });
      }
      return () => arquivo;
    }

    areaDeArquivo('#em-cartao', '#em-cartaoarq', async f => {
      const aviso = (t, tipo) => { const p = $('#em-cartaores'); if (p) { p.textContent = t; p.className = 'cad-status ' + (tipo || ''); } };
      if (f.size > 8e6) return aviso('Arquivo maior que 8 MB.', 'erro');
      aviso('Lendo o cartão… leva alguns segundos.', 'lendo');
      let x;
      try {
        x = await (await fetch('/api/empresas/cartao', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dados: await lerArquivo(f) }) })).json();
      } catch (err) { x = { ok: false, motivo: 'o escritório não respondeu' }; }
      if (!x.ok) return aviso(x.motivo, 'erro');
      const c = x.cartao;
      for (const k of ['nome', 'uf', 'anexo']) if (c[k] && $('#em-' + k)) $('#em-' + k).value = c[k];
      if (c.cnpj) $('#em-cnpj').value = comMascara(c.cnpj);
      aviso((c.cnpjConfere ? '✓ Dados preenchidos.' : 'O CNPJ lido não confere, corrija antes de salvar.') +
        (c.cnae ? ` CNAE ${c.cnae} — ${c.atividade}.` : ''), c.cnpjConfere ? 'ok' : 'erro');
    });
    const certificado = areaDeArquivo('#em-certsolta', '#em-pfx');
    if ($('#em-ver')) $('#em-ver').addEventListener('click', () => {
      const s = $('#em-senha'); s.type = s.type === 'password' ? 'text' : 'password';
    });

    $('#em-ok').addEventListener('click', async () => {
      const v = i => $('#em-' + i).value.trim();
      const pfx = certificado();
      const senha = pfx ? $('#em-senha').value : '';
      if (pfx && !senha) { $('#em-erro').textContent = 'Digite a senha do certificado.'; return; }
      // o nome do arquivo costuma trazer o CNPJ: evita trocar certificado de loja
      const noNome = pfx && (/\d{14}/.exec(pfx.name) || [])[0];
      if (noNome && noNome !== v('cnpj').replace(/\D/g, '')) {
        $('#em-erro').textContent = 'O certificado escolhido é do CNPJ ' + comMascara(noNome) + ', diferente do cadastro.';
        return;
      }
      const botao = $('#em-ok');
      botao.disabled = true;
      const r = await api('', 'POST', { nome: v('nome'), cnpj: v('cnpj'), uf: v('uf'), regime: $('#em-regime').value,
        anexo: v('anexo'), rbt12: v('rbt12'), pasta: v('pasta'), auto: e.auto });
      if (!r.ok) { botao.disabled = false; $('#em-erro').textContent = r.motivo; return; }
      let falhaCert = '';
      if (pfx) {
        const x = await api(`/${r.empresa.id}/certificado`, 'PUT', { dados: await lerArquivo(pfx), senha });
        if (!x.ok) falhaCert = x.motivo;
      }
      await carregar();
      await rotina(r.empresa.id);
      if (falhaCert && $('#em-erro')) $('#em-erro').textContent = 'Empresa salva, mas o certificado não entrou: ' + falhaCert;
    });
  }

  async function rotina(id, mes) {
    const e = lista.find(x => x.id === id);
    if (!e) return;
    const a = await api(`/${id}/apuracao${mes ? '?mes=' + mes : ''}`);
    if (!a.ok) return abrirModal(`<h2>${esc(e.nome)}</h2><p class="hint" style="color:var(--warn)">${esc(a.motivo)}</p>`);
    const r = a.apuracao;
    const linha = (n, v) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:4px 0;border-bottom:1px solid var(--line)"><span>${n}</span><b>${v}</b></div>`;
    abrirModal(`<h2>${esc(e.nome)}</h2>
      <p class="hint">Pasta: ${esc(e.pasta)}</p>

      <h4>1. Colocar XMLs (notas e cupons, de venda e compra)</h4>
      <label class="emp-solta" id="em-solta">Arraste os XML ou um ZIP aqui, ou clique para escolher
        <input type="file" id="em-xml" accept=".xml,.zip" multiple hidden></label>
      <p class="hint" id="em-xmlres"></p>

      <h4>2. Apuração</h4>
      ${r.meses.length ? `<div class="frow"><label>Mês</label><select id="em-mes">${r.meses.map(m =>
        `<option ${m === r.mes ? 'selected' : ''}>${m}</option>`).join('')}</select></div>` : ''}
      ${(r.vereditos || []).length ? `<div class="vd">${r.vereditos.map(x => `<p class="${x.tipo}"><b>${
        { pode: '✅ Pode', nao: '⛔ Não pode', falta: '❗ Falta', conferir: '🔎 Conferir' }[x.tipo]}</b> ${esc(x.texto)}</p>`).join('')}</div>` : ''}
      ${r.meses.length ? '<div class="vd-parecer" id="em-parecer">Escrevendo o parecer do setor de Tributos…</div>' : ''}
      ${r.meses.length ? `
        ${linha('Notas de venda', r.notasVenda)}${linha('Receita de vendas', reais(r.receita))}
        ${linha('Devoluções', reais(r.devolucoes))}${linha('Receita líquida', reais(r.receitaLiquida))}
        ${linha('Compras', r.notasCompra + ' · ' + reais(r.compras))}
        ${linha('Vendas com ICMS-ST', reais(r.receitaComSt))}${linha('Possível monofásico', reais(r.receitaMonofasica))}
        ${r.das ? linha(`DAS estimado (${r.das.aliquotaEfetiva}%)`, reais(r.das.valor)) : ''}
        <button class="btn primary wide" id="em-analisar">💬 Tirar dúvida com o setor de Tributos</button>`
        : '<p class="hint">Nenhuma nota ainda.</p>'}

      <h4>3. Buscar notas de compra na Sefaz</h4>
      ${e.temCert ? `<p class="hint">🔐 Certificado guardado. ${esc(e.ultimoResultado || 'Ainda não houve busca.')}</p>
        <button class="btn wide" id="em-buscar">⬇ Buscar agora</button>
        <label class="hint" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="em-auto" ${e.auto ? 'checked' : ''} style="width:auto"> Buscar sozinho, de hora em hora</label>
        <button class="btn wide danger" id="em-semcert">Apagar o certificado</button>`
      : local ? `<div class="frow"><label>Certificado A1 (.pfx ou .p12)</label><input type="file" id="em-pfx" accept=".pfx,.p12"></div>
        ${campo('em-senha', 'Senha do certificado', '', '', 'password')}
        <button class="btn wide" id="em-cert">Guardar certificado</button>
        <p class="hint">Fica só neste computador, fora da pasta que os agentes leem; a senha é cifrada pelo Windows.</p>`
      : '<p class="hint">Cadastre o certificado no próprio computador do escritório (link 127.0.0.1).</p>'}
      <p class="hint" id="em-erro" style="color:var(--warn)"></p>
      <p class="hint">A Sefaz entrega só as notas emitidas <b>contra</b> a empresa (compras), muitas vezes em resumo até a manifestação. As vendas entram pelo XML acima. Notas de serviço (NFS-e) não vêm por aqui.</p>
      <button class="btn wide ghost" id="em-editar">✎ Editar cadastro</button>
      <button class="btn wide ghost" id="em-tirar">Tirar da lista (a pasta continua)</button>`);

    const erro = t => { $('#em-erro').textContent = t; };

    // o parecer chega sozinho, alguns segundos depois dos números
    const caixa = $('#em-parecer');
    if (caixa) api(`/${id}/parecer?mes=${r.mes}`).then(x => {
      caixa.innerHTML = x.ok && x.texto
        ? esc(x.texto).replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/^#+\s*/gm, '')
        : esc(x.ok ? 'Sem notas neste mês para analisar.' : (x.motivo || 'reinicie o escritório'));
    });
    const refazer = async () => { await carregar(); rotina(id, $('#em-mes') ? $('#em-mes').value : ''); };

    async function subir(arquivos) {
      const total = { vendas: 0, compras: 0, cancelamentos: 0, recusados: 0 };
      let falha = '', i = 0;
      for (const f of arquivos) {
        $('#em-xmlres').textContent = `Enviando ${++i} de ${arquivos.length}…`;
        if (f.size > 30e6) { falha = f.name + ': maior que 30 MB'; continue; }
        const x = await api(`/${id}/xml`, 'POST', { nome: f.name, dados: await lerArquivo(f) });
        if (!x.ok) falha = f.name + ': ' + x.motivo;
        else for (const k in total) total[k] += x.resultado[k];
      }
      await rotina(id);
      $('#em-xmlres').textContent = `Entraram ${total.vendas} venda(s), ${total.compras} compra(s) e ${total.cancelamentos} cancelamento(s)` +
        (total.recusados ? `; ${total.recusados} recusado(s) (não são NF-e desta empresa)` : '') + (falha ? ' · ' + falha : '');
    }
    $('#em-xml').addEventListener('change', ev => subir(Array.from(ev.target.files)));
    $('#em-solta').addEventListener('dragover', ev => ev.preventDefault());
    $('#em-solta').addEventListener('drop', ev => { ev.preventDefault(); subir(Array.from(ev.dataTransfer.files)); });

    const em = (sel, evento, fn) => { if ($(sel)) $(sel).addEventListener(evento, fn); };
    em('#em-mes', 'change', ev => rotina(id, ev.target.value));
    em('#em-editar', 'click', () => cadastro(e));
    em('#em-tirar', 'click', async ev => {
      const b = ev.target;
      if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.textContent = 'Clique de novo para tirar (o certificado é apagado)'; return; }
      await api(`/${id}/tirar`, 'POST');
      $('#modal').classList.add('hidden'); carregar();
    });
    em('#em-analisar', 'click', () => {
      localStorage.setItem('projeto:setor-fiscal', 'emp-' + id);
      $('#modal').classList.add('hidden');
      __escritorio.abrirSetor('fiscal');
      $('#cv-texto').value = `Quais as possibilidades fiscais e os riscos de ${r.mes}?`;
    });
    em('#em-cert', 'click', async () => {
      const f = $('#em-pfx').files[0];
      if (!f) return erro('escolha o arquivo do certificado');
      const x = await api(`/${id}/certificado`, 'PUT', { dados: await lerArquivo(f), senha: $('#em-senha').value });
      $('#em-senha').value = '';
      if (!x.ok) return erro(x.motivo);
      refazer();
    });
    em('#em-semcert', 'click', async ev => {
      const b = ev.target;
      if (b.dataset.certeza !== '1') { b.dataset.certeza = '1'; b.textContent = 'Clique de novo para apagar'; return; }
      await api(`/${id}/certificado`, 'DELETE'); refazer();
    });
    em('#em-buscar', 'click', async ev => {
      ev.target.disabled = true; ev.target.textContent = 'consultando a Sefaz…';
      const x = await api(`/${id}/buscar`, 'POST');
      await refazer();
      if (!x.ok) setTimeout(() => erro(x.motivo), 800);
    });
    em('#em-auto', 'change', async ev => { await api('', 'POST', Object.assign({}, e, { auto: ev.target.checked })); await carregar(); });
  }

  $('#pane-empresas').addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.id === 'emp-nova') cadastro();
    else if (b.dataset.abrir) rotina(b.dataset.abrir);
  });
  carregar();
})();
