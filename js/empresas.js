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
        <p class="desc">CNPJ ${esc(e.cnpj)} · ${esc(e.regime)} · ${e.temCert ? '🔐 certificado ok' : 'sem certificado'}${e.auto ? ' · busca automática' : ''}</p>
        <button class="btn primary wide" data-abrir="${esc(e.id)}">Abrir rotina fiscal</button>
      </div>`).join('') + '<button class="btn wide" id="emp-nova">＋ Nova empresa</button>';
  }

  function campo(id, rotulo, valor, dica, tipo = 'text') {
    return `<div class="frow"><label>${rotulo}</label><input id="${id}" type="${tipo}" value="${esc(valor)}" placeholder="${dica}" autocomplete="off"></div>`;
  }
  const opcoes = (id, rotulo, valor, lista) =>
    `<div class="frow"><label>${rotulo}</label><select id="${id}">${lista.map(([v, n]) =>
      `<option value="${v}" ${v === valor ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`;

  function abrirModal(html) { $('#modal-body').innerHTML = html; $('#modal').classList.remove('hidden'); }

  function cadastro(e) {
    e = e || {};
    abrirModal(`<h2>${e.id ? 'Editar empresa' : 'Nova empresa'}</h2>
      ${e.id ? '' : `<label class="emp-solta" id="em-cartao">📄 Suba o cartão CNPJ (PDF ou foto) e eu preencho
        <input type="file" id="em-cartaoarq" accept=".pdf,.png,.jpg,.jpeg" hidden></label>
        <p class="hint" id="em-cartaores"></p>`}
      ${campo('em-nome', 'Nome', e.nome, 'Razão social ou apelido')}
      ${campo('em-cnpj', 'CNPJ', e.cnpj, '14 números')}
      ${campo('em-uf', 'UF', e.uf || 'SP', 'SP')}
      ${opcoes('em-regime', 'Regime', e.regime || 'simples', [['simples', 'Simples Nacional'], ['presumido', 'Lucro Presumido'], ['real', 'Lucro Real']])}
      ${opcoes('em-anexo', 'Anexo do Simples', e.anexo || 'I', [['I', 'I — Comércio'], ['II', 'II — Indústria'], ['III', 'III — Serviços']])}
      ${campo('em-rbt12', 'Receita dos últimos 12 meses (R$)', e.rbt12 || '', 'ex.: 600000', 'number')}
      ${campo('em-pasta', 'Pasta do projeto', e.pasta, 'vazio: crio em Documentos\\Empresas GFI')}
      ${e.id || !local ? '' : `<div class="frow"><label>Certificado A1 (opcional, para baixar as notas)</label><input type="file" id="em-pfx" accept=".pfx,.p12"></div>
        ${campo('em-senha', 'Senha do certificado', '', '', 'password')}`}
      <p class="hint" id="em-erro" style="color:var(--warn)"></p>
      <button class="btn primary wide" id="em-ok">Salvar</button>`);
    if (e.id) $('#em-cnpj').disabled = true;

    async function subirCartao(f) {
      const aviso = t => { if ($('#em-cartaores')) $('#em-cartaores').textContent = t; };
      if (!f) return;
      if (f.size > 8e6) return aviso('Arquivo maior que 8 MB.');
      aviso('Lendo o cartão… pode levar até um minuto.');
      let x;
      try {
        x = await (await fetch('/api/empresas/cartao', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dados: await lerArquivo(f) }) })).json();
      } catch (err) { x = { ok: false, motivo: 'o escritório não respondeu' }; }
      if (!x.ok) return aviso(x.motivo);
      const c = x.cartao;
      for (const k of ['nome', 'cnpj', 'uf', 'anexo']) if (c[k] && $('#em-' + k)) $('#em-' + k).value = c[k];
      aviso((c.cnpjConfere ? '✅ Preenchido.' : '⚠️ O CNPJ lido não confere, corrija antes de salvar.') +
        (c.cnae ? ` CNAE ${c.cnae} — ${c.atividade}.` : '') +
        ' O cartão não informa o regime nem a receita: confira o anexo e complete.');
    }
    if ($('#em-cartao')) {
      $('#em-cartaoarq').addEventListener('change', ev => subirCartao(ev.target.files[0]));
      $('#em-cartao').addEventListener('dragover', ev => ev.preventDefault());
      $('#em-cartao').addEventListener('drop', ev => { ev.preventDefault(); subirCartao(ev.dataTransfer.files[0]); });
    }
    $('#em-ok').addEventListener('click', async () => {
      const v = i => $('#em-' + i).value.trim();
      const pfx = $('#em-pfx') && $('#em-pfx').files[0];
      const senha = pfx ? $('#em-senha').value : '';
      const r = await api('', 'POST', { nome: v('nome'), cnpj: v('cnpj'), uf: v('uf'), regime: v('regime'),
        anexo: v('anexo'), rbt12: v('rbt12'), pasta: v('pasta'), auto: e.auto });
      if (!r.ok) { $('#em-erro').textContent = r.motivo; return; }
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
        `<option ${m === r.mes ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
        ${linha('Notas de venda', r.notasVenda)}${linha('Receita de vendas', reais(r.receita))}
        ${linha('Devoluções', reais(r.devolucoes))}${linha('Receita líquida', reais(r.receitaLiquida))}
        ${linha('Compras', r.notasCompra + ' · ' + reais(r.compras))}
        ${linha('Vendas com ICMS-ST', reais(r.receitaComSt))}${linha('Possível monofásico', reais(r.receitaMonofasica))}
        ${r.das ? linha(`DAS estimado (${r.das.aliquotaEfetiva}%)`, reais(r.das.valor)) : ''}
        ${r.avisos.map(x => `<p class="hint">⚠️ ${esc(x)}</p>`).join('')}
        <button class="btn primary wide" id="em-analisar">💬 Ver possibilidades fiscais com o setor de Tributos</button>`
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
      $('#cv-texto').value = `Leia relatorios/apuracao-${r.mes}.md e os XMLs desta empresa e aponte as possibilidades fiscais: segregação de monofásico e ICMS-ST, enquadramento de anexo, comparação de regime e riscos. Diga o que é certo e o que precisa conferir.`;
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
