/* ===========================================================
   hub.js — as conexões com as empresas (aba Hub)

   A lista mora em data/conexoes.json, no servidor, para valer no
   computador e no celular. Sem arquivo, vale a lista PADRAO.
   =========================================================== */
(() => {
  const PADRAO = [
    { id: 'lunaro', emoji: '🏬', nome: 'Grupo Lunaro', sub: 'Central de Lojas', resumo: 'lunaro',
      desc: 'Financeiro e RH das 4 lojas: receita, conciliação bancária e DRE.',
      url: 'https://script.google.com/macros/s/AKfycbx4rJdGb84cmT7u4WvvFbP3YcBdTkN0jXQ9gntPU-zK32-ZkA12_wJFzR5Xj8nsI2JC/exec',
      codigo: '' },
    { id: 'gfi-bpo', emoji: '🧾', nome: 'GFI BPO', sub: 'Painel e site',
      desc: 'Painel de gestão financeira multiempresa e o site da GFI.',
      url: 'https://www.bruno-ricardo.com/app', codigo: '', site: 'https://www.bruno-ricardo.com/' }
  ];
  const CORES = ['#2563eb', '#22c55e', '#f59e0b', '#ec4899'];

  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const linkOk = u => /^https?:\/\/\S+$/i.test(u || '');

  let itens = PADRAO, podeSalvar = false, lunaro = null;

  const botao = (href, texto) => linkOk(href)
    ? `<a class="mini act" style="text-decoration:none;display:block" href="${esc(href)}" target="_blank" rel="noopener">${texto}</a>` : '';

  function resumoLunaro() {
    const d = lunaro;
    if (!d) return '<div class="rmeta">Buscando dados reais…</div>';
    if (!d.ok) return `<div class="rmeta" style="color:var(--warn)">Não consegui ler os dados agora — ${esc(d.motivo)}</div>`;
    const max = Math.max(1, ...d.lojas.map(l => l.receita || 0));
    const [a, m] = String(d.lojas[0] && d.lojas[0].mes || '').split('-');
    const status = { fechado: 'fechado', fechado_ressalvas: 'fechado, com ressalvas', pendente: 'mês ainda não fechado', sem_dado: 'sem dado' };
    return `<div class="rmeta" style="margin:0 0 6px">Receita por unidade${m ? ` · ${m}/${esc(a)}` : ''}</div>` +
      d.lojas.map((l, i) => {
        const pct = l.receita ? Math.max(4, Math.round(100 * l.receita / max)) : 2;
        const valor = l.receita != null
          ? Number(l.receita).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'sem dado';
        return `<div class="bar"><i style="width:${pct}%;background:${CORES[i % CORES.length]}"></i></div>` +
          `<div class="rmeta">${esc(l.nome || l.loja)} — ${valor} · ${esc(status[l.status] || l.status || 'sem dado')}</div>`;
      }).join('') +
      `<div class="rmeta" style="margin-top:6px">atualizado · ${new Date(d.geradoEm).toLocaleString('pt-BR')}</div>`;
  }

  function pintar() {
    const alvo = $('#hub-lista');
    if (!alvo) return;
    alvo.innerHTML = itens.map((c, i) => `
      <div class="hcard">
        <div class="top">
          <div class="emo">${esc(c.emoji || '🔗')}</div>
          <div class="nm">${esc(c.nome)} <span style="color:var(--txt-dim);font-weight:600">${c.sub ? '· ' + esc(c.sub) : ''}</span></div>
        </div>
        ${c.desc ? `<p class="desc">${esc(c.desc)}</p>` : ''}
        ${c.resumo === 'lunaro' ? `<div class="roomcard" style="padding:0;border:none;background:none">${resumoLunaro()}</div>` : ''}
        <div class="acts" style="display:flex;flex-direction:column;gap:6px;margin-top:10px">
          ${botao(c.url, '↗ Abrir painel')}
          ${botao(c.codigo, '🛠️ Editar o código')}
          ${botao(c.site, '🌐 Abrir o site')}
          <div style="display:flex;gap:6px">
            <button class="mini act" data-copiar="${i}" style="flex:1">Copiar link</button>
            ${podeSalvar ? `<button class="mini act" data-editar="${i}" style="flex:1">✎ Editar</button>` : ''}
          </div>
        </div>
      </div>`).join('') +
      (podeSalvar
        ? '<button class="btn wide" id="hub-nova">＋ Nova conexão</button>'
        : '<p class="hint">Para incluir ou editar conexões, o escritório precisa ser reiniciado.</p>');
  }

  async function salvar(lista) {
    const r = await fetch('/api/conexoes', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ itens: lista })
    }).then(x => x.json()).catch(() => ({ ok: false, motivo: 'o escritório não respondeu' }));
    if (r.ok) { itens = lista; pintar(); }
    return r;
  }

  function formulario(i) {
    const c = itens[i] || {};
    const campo = (id, rotulo, valor, dica) =>
      `<div class="frow"><label>${rotulo}</label><input id="${id}" value="${esc(valor)}" placeholder="${dica}"></div>`;
    const modal = $('#modal');
    $('#modal-body').innerHTML = `
      <h2>${i == null ? 'Nova conexão' : 'Editar conexão'}</h2>
      ${campo('cx-nome', 'Empresa', c.nome, 'ex.: Grupo Lunaro')}
      ${campo('cx-sub', 'Complemento', c.sub, 'ex.: Central de Lojas')}
      ${campo('cx-url', 'Link do painel', c.url, 'https://…')}
      ${campo('cx-codigo', 'Link do código (Apps Script)', c.codigo, 'opcional')}
      ${campo('cx-site', 'Link do site', c.site, 'opcional')}
      ${campo('cx-pasta', 'Pasta do projeto neste computador (para os agentes trabalharem nela)', c.pasta, 'C:\\Users\\...\\empresa')}
      ${campo('cx-desc', 'O que é', c.desc, 'uma frase')}
      <p class="hint" id="cx-erro" style="color:var(--warn)"></p>
      <button class="btn primary wide" id="cx-ok">Salvar</button>
      ${i == null ? '' : '<button class="btn wide danger" id="cx-tirar">Remover esta conexão</button>'}`;
    modal.classList.remove('hidden');

    $('#cx-ok').addEventListener('click', async () => {
      const v = id => $('#' + id).value.trim();
      const novo = Object.assign({}, c, {
        id: c.id || 'cx-' + Date.now(), emoji: c.emoji || '🔗',
        nome: v('cx-nome'), sub: v('cx-sub'), url: v('cx-url'), codigo: v('cx-codigo'), site: v('cx-site'), desc: v('cx-desc'), pasta: v('cx-pasta').replace(/^"|"$/g, '')
      });
      if (!novo.nome || !(linkOk(novo.url) || (!novo.url && novo.pasta))) {
        $('#cx-erro').textContent = 'Preencha a empresa e um link (https://) ou a pasta do projeto'; return; }
      const lista = itens.slice();
      if (i == null) lista.push(novo); else lista[i] = novo;
      const r = await salvar(lista);
      if (r.ok) modal.classList.add('hidden'); else $('#cx-erro').textContent = r.motivo;
    });

    const tirar = $('#cx-tirar');
    if (tirar) tirar.addEventListener('click', async () => {
      if (tirar.dataset.certeza !== '1') { tirar.dataset.certeza = '1'; tirar.textContent = 'Clique de novo para remover'; return; }
      const r = await salvar(itens.filter((_, n) => n !== i));
      if (r.ok) modal.classList.add('hidden'); else $('#cx-erro').textContent = r.motivo;
    });
  }

  document.addEventListener('click', async e => {
    const b = e.target.closest('#pane-hub button');
    if (!b) return;
    if (b.id === 'hub-nova') return formulario(null);
    if (b.dataset.editar != null) return formulario(Number(b.dataset.editar));
    if (b.dataset.copiar != null) {
      const c = itens[Number(b.dataset.copiar)], url = c.url || c.pasta;
      // fora de https/localhost (ex.: celular pelo Tailscale) não há clipboard
      try { await navigator.clipboard.writeText(url); b.textContent = 'Copiado'; }
      catch (err) { window.prompt('Copie o link:', url); }
    }
  });

  async function lerLunaro() {
    if (!itens.some(c => c.resumo === 'lunaro')) return;
    try { lunaro = await (await fetch('/api/lunaro/resumo')).json(); }
    catch (e) { lunaro = { ok: false, motivo: 'escritório sem resposta' }; }
    pintar();
  }

  async function iniciar() {
    pintar();
    try {
      const r = await fetch('/api/conexoes');
      if (r.ok) {
        const d = await r.json();
        podeSalvar = true;
        if (Array.isArray(d.itens)) itens = d.itens;
      }
    } catch (e) { /* segue com a lista padrão */ }
    pintar();
    lerLunaro();
    setInterval(lerLunaro, 5 * 60 * 1000);
  }
  iniciar();
})();
