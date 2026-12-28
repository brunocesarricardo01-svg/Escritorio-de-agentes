/* ===========================================================
   conversa.js — falar com um agente ou com um departamento.

   Cada conversa é uma sessão do Claude Code rodando DENTRO da pasta
   do sistema: lê o código, roda os scripts de diagnóstico do
   próprio projeto e responde sobre o que encontrou.

   Dá para digitar, ditar pelo microfone, ouvir a resposta e mandar
   print ou PDF (colar, arrastar ou 📎).

   Investigar = só leitura.  Resolver = pode mexer no projeto.
   =========================================================== */
const CONVERSA = (() => {

  let id = null, quem = null, nome = 'Agente', modo = 'investigar', timer = null, rapido = null;
  let anexos = [];                 // { nome, dados (data URL) }
  let enviando = false, ultimoHtml = '';
  let ouvir = false, falado = null; // ler respostas em voz alta
  let mic = null;

  const $ = i => document.getElementById(i);
  const el = {
    painel:  () => $('mon-conversa'),
    linhas:  () => $('cv-linhas'),
    texto:   () => $('cv-texto'),
    enviar:  () => $('cv-enviar'),
    atalhos: () => $('cv-atalhos')
  };

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /** deixa `código` e **negrito** legíveis sem puxar uma biblioteca */
  const formata = t => esc(t)
    .replace(/```[a-z]*\n([\s\S]*?)```/g, (m, p) => '<code>' + p.trim() + '</code>')
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/^#{1,4} +(.+)$/gm, '<b class="cv-tit">$1</b>')
    .replace(/\[([^\]\n]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/(?:^\|.*\|[ \t]*(?:\n|$))+/gm, bloco => '<table class="cv-tab">' + bloco.trim().split('\n')
      .filter(l => !/^\|[\s:|-]+\|\s*$/.test(l))
      .map((l, i) => '<tr>' + l.trim().slice(1, -1).split('|').map(c => (i ? '<td>' : '<th>') + c.trim() + (i ? '</td>' : '</th>')).join('') + '</tr>')
      .join('') + '</table>');

  /** a resposta pronta para colar no WhatsApp: *negrito*, sem # e a tabela em linhas */
  const paraMensagem = t => String(t)
    .replace(/(?:^\|.*\|[ \t]*(?:\n|$))+/gm, bloco => {
      const [titulos, ...linhas] = bloco.trim().split('\n').filter(l => !/^\|[\s:|-]+\|\s*$/.test(l))
        .map(l => l.trim().slice(1, -1).split('|').map(c => c.trim().replace(/\*\*/g, '')));
      return linhas.map(l => '• *' + l[0] + '* — ' + l.slice(1).map((c, i) => titulos[i + 1] + ': ' + c).join('; ')).join('\n') + '\n';
    })
    .replace(/^#{1,4} +(.+)$/gm, (m, titulo) => '*' + titulo.replace(/\*\*/g, '') + '*')
    .replace(/\*\*([^*\n]+)\*\*/g, '*$1*')
    .replace(/\[([^\]\n]+)\]\((https?:[^)\s]+)\)/g, '$1: $2')
    .replace(/`/g, '');

  /** copia nos dois formatos: Word e e-mail recebem a tabela, WhatsApp recebe o texto */
  async function copiar(texto, botao) {
    const simples = paraMensagem(texto);
    const rico = '<div style="white-space:pre-wrap">' + formata(texto).replace(/<table class="cv-tab">/g, '<table border="1" cellpadding="4" style="border-collapse:collapse;white-space:normal">') + '</div>';
    let ok = false;
    try {
      await navigator.clipboard.write([new ClipboardItem({
        'text/plain': new Blob([simples], { type: 'text/plain' }), 'text/html': new Blob([rico], { type: 'text/html' }) })]);
      ok = true;
    } catch (e) {   // pelo celular (http) o navegador não libera a área de transferência nova
      const area = document.createElement('textarea');
      area.value = simples; document.body.appendChild(area); area.select();
      ok = document.execCommand('copy');
      area.remove();
    }
    botao.textContent = ok ? '✓ Copiado' : 'Não deu, selecione o texto';
    setTimeout(() => { botao.textContent = '📋 Copiar'; }, 2000);
  }

  const ATALHOS = {
    setor: ['O que este setor faz e quem cuida de quê?',
            'Quais são os prazos do setor neste mês?',
            'Me monte um checklist para começar o trabalho de hoje'],
    padrao: ['Faça um diagnóstico rápido do sistema',
             'Tem algum erro nos logs?',
             'O que esse projeto faz, em 5 linhas?']
  };

  let claude = null;   // { instalado, conectado }
  let mensagens = [];  // o que está na tela, para o botão de copiar

  async function checarLogin() {
    try { claude = await (await fetch('/api/claude')).json(); }
    catch (e) { claude = null; }
  }

  /** cada projeto tem a sua conversa: o id é "quem--projeto" */
  function usarProjeto(projeto) {
    const novoId = projeto ? quem + '--' + projeto : quem;
    if (novoId !== id) { el.linhas().innerHTML = ''; ultimoHtml = ''; falado = null; }
    id = novoId;
  }

  async function carregarProjetos(padrao) {
    let lista = [];
    try { lista = (await (await fetch('/api/projetos')).json()).projetos || []; } catch (e) {}
    const salvo = localStorage.getItem('projeto:' + quem);
    const escolhido = [salvo, padrao].find(p => lista.some(x => x.id === p)) || (lista[0] && lista[0].id) || '';
    $('cv-projeto').innerHTML = lista.map(p =>
      `<option value="${esc(p.id)}" ${p.id === escolhido ? 'selected' : ''}>${esc(p.nome)}</option>`).join('');
    usarProjeto(escolhido);
    atualizar();
  }

  function abrir(novoQuem, comQuem, projetoPadrao) {
    if (novoQuem !== quem) { anexos = []; el.texto().value = ''; el.linhas().innerHTML = ''; ultimoHtml = ''; }
    quem = novoQuem;
    id = null;
    nome = comQuem || 'Agente';
    falado = null;
    el.painel().classList.remove('hidden');
    pintarAtalhos();
    pintarAnexos();
    checarLogin().then(atualizar);
    carregarProjetos(projetoPadrao);
    clearInterval(timer);
    timer = setInterval(atualizar, 2500);
    el.texto().focus();
  }

  function fechar() {
    el.painel().classList.add('hidden');
    clearInterval(timer);
    clearInterval(rapido);
    pararMic();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }

  const aberto = () => !el.painel().classList.contains('hidden');

  function pintarAtalhos() {
    const lista = String(quem).startsWith('setor-') ? ATALHOS.setor : ATALHOS.padrao;
    el.atalhos().innerHTML = lista.map(t => `<button>${esc(t)}</button>`).join('');
    el.atalhos().querySelectorAll('button').forEach((b, i) =>
      b.addEventListener('click', () => { el.texto().value = lista[i]; el.texto().focus(); }));
  }

  async function atualizar() {
    if (!id || !aberto()) return;
    // se está sem login, reconfere: o servidor guarda 30s, então não pesa.
    if (claude && claude.instalado && !claude.conectado) await checarLogin();
    const pedido = id;
    let e;
    try { e = await (await fetch(`/api/agentes/${pedido}/chat`)).json(); }
    catch (err) { return; }
    if (pedido === id) pintar(e);
  }

  function pintar(e) {
    const c = el.linhas();
    const nofim = c.scrollHeight - c.scrollTop - c.clientHeight < 60;

    mensagens = e.historico;
    let html = e.historico.map((m, n) => {
      const quem = m.quem === 'voce' ? 'Você' : nome;
      const tag = (m.modo === 'resolver' ? ' · modo resolver' : '') +
                  (m.anexos ? ` · 📎 ${m.anexos} anexo(s)` : '');
      return `<div class="cv-msg ${m.quem}"><span class="qm">${esc(quem + tag)}</span>${formata(m.texto)}${m.quem === 'agente' ? `<button class="mini cv-copiar" data-copiar="${n}">📋 Copiar</button>` : ''}</div>`;
    }).join('');

    const semLogin = e.precisaLogin || (claude && claude.instalado && !claude.conectado);
    const semClaude = claude && !claude.instalado;
    if (semClaude) {
      html += `<div class="cv-msg sistema"><b>Não encontrei o Claude Code nesta máquina.</b></div>`;
    } else if (semLogin) {
      html += `<div class="cv-msg sistema"><b>O Claude Code não está conectado nesta máquina.</b><br><br>
        Abra um terminal e rode <code>claude auth login</code></div>`;
    } else if (e.erro) {
      html += `<div class="cv-msg sistema">${esc(e.erro)}</div>`;
    }
    if (e.rodando) {
      if (e.parcial) html += `<div class="cv-msg agente"><span class="qm">${esc(nome)}</span>${formata(e.parcial)}</div>`;
      html += `<div class="cv-pensando"><i></i>${esc(e.passo || (e.parcial ? 'escrevendo' : 'pensando'))}… ${e.segundos || 0}s
        <button class="mini" data-parar>■ parar</button></div>`;
    }
    if (!html) {
      html = `<div class="cv-msg sistema">Falando com <b>${esc(nome)}</b>. Digite, clique em 🎤 para ditar,
        ou cole um print com Ctrl+V.</div>`;
    }

    // só redesenha quando muda, senão o texto selecionado some a cada 2,5s
    if (html !== ultimoHtml) {
      c.innerHTML = ultimoHtml = html;
      if (nofim) c.scrollTop = c.scrollHeight;
    }

    clearInterval(rapido);
    rapido = e.rodando ? setInterval(atualizar, 700) : null;

    const travado = enviando || e.rodando || semLogin || semClaude;
    el.enviar().disabled = travado;
    el.enviar().textContent = e.rodando ? 'pensando…' : semLogin ? 'sem login' : 'Enviar';

    const ultima = e.historico.filter(m => m.quem === 'agente').pop();
    const marca = ultima ? ultima.quando : 0;
    if (falado !== null && marca > falado && ouvir) falar(ultima.texto);
    falado = marca;
  }

  /* ---------------- voz ---------------- */
  function falar(t) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(t).replace(/```[\s\S]*?```/g, '').replace(/[*`#|]/g, ''));
    u.lang = 'pt-BR'; u.rate = 1.05;
    speechSynthesis.speak(u);
  }

  function pararMic() { if (mic) { const m = mic; mic = null; m.stop(); } $('cv-mic').classList.remove('rec'); }

  /** ao parar de falar, o texto volta com vírgula e ponto; se você já mexeu ou enviou, fica como está */
  async function pontuarDitado() {
    const campo = el.texto(), ditado = campo.value;
    if (!ditado.trim()) return;
    const antes = campo.placeholder;
    campo.classList.add('pontuando');
    try {
      const r = await (await fetch('/api/pontuar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texto: ditado }) })).json();
      if (r.ok && campo.value === ditado) campo.value = r.texto;
    } catch (e) { /* sem pontuação, o texto ditado continua valendo */ }
    campo.classList.remove('pontuando');
    campo.placeholder = antes;
  }

  function ligarMic() {
    if (mic) return pararMic();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || !window.isSecureContext)
      return alertaSistema('O microfone só funciona no Chrome ou Edge, pelo link http://127.0.0.1 deste computador. Aqui, digite ou use o ditado do teclado.');
    const antes = el.texto().value ? el.texto().value.trim() + ' ' : '';
    mic = new SR();
    mic.lang = 'pt-BR'; mic.continuous = true; mic.interimResults = true;
    mic.onresult = ev => { if (mic) el.texto().value = antes + Array.from(ev.results, r => r[0].transcript).join(''); };
    mic.onerror = ev => { if (ev.error === 'not-allowed') alertaSistema('O navegador bloqueou o microfone. Libere no cadeado ao lado do endereço.'); };
    mic.onend = () => { mic = null; $('cv-mic').classList.remove('rec'); pontuarDitado(); };
    mic.start();
    $('cv-mic').classList.add('rec');
  }

  /* ---------------- anexos ---------------- */
  function juntar(arquivos) {
    for (const f of arquivos) {
      if (!/^(image\/(png|jpeg|webp|gif)|application\/pdf)$/.test(f.type)) { alertaSistema('Só aceito imagem ou PDF.'); continue; }
      if (f.size > 8e6) { alertaSistema('Arquivo maior que 8 MB.'); continue; }
      const r = new FileReader();
      r.onload = () => {
        if (anexos.length >= 4) return alertaSistema('No máximo 4 anexos por mensagem.');
        anexos.push({ nome: f.name || 'print', dados: r.result });
        pintarAnexos();
      };
      r.readAsDataURL(f);
    }
  }

  function pintarAnexos() {
    $('cv-anexos').innerHTML = anexos.map((a, i) =>
      `<span class="cv-anexo">${a.dados.startsWith('data:image') ? `<img src="${a.dados}" alt="">` : '📄'}
        ${esc(a.nome)} <button data-tirar="${i}" title="Tirar">✕</button></span>`).join('');
  }

  /** o usuário logou noutro terminal: rechecar sem recarregar a página */
  async function rechecar() { await checarLogin(); atualizar(); }

  async function enviar() {
    const t = el.texto().value.trim();
    // ainda respondendo: o texto fica na caixa em vez de se perder
    if ((!t && !anexos.length) || !id || el.enviar().disabled) return;
    pararMic();
    enviando = true;
    el.enviar().disabled = true;
    const mandados = anexos;
    el.texto().value = ''; anexos = []; pintarAnexos();
    const devolver = motivo => {
      el.texto().value = t; anexos = mandados; pintarAnexos(); alertaSistema(motivo);
    };
    try {
      const r = await (await fetch(`/api/agentes/${id}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto: t, modo, anexos: mandados })
      })).json();
      if (!r.ok) devolver(r.motivo || 'não consegui enviar');
    } catch (e) { devolver('não consegui falar com o servidor'); }
    enviando = false;
    atualizar();
  }

  function alertaSistema(txt) {
    el.linhas().insertAdjacentHTML('beforeend', `<div class="cv-msg sistema">${esc(txt)}</div>`);
    el.linhas().scrollTop = el.linhas().scrollHeight;
  }

  function ligarEventos() {
    el.enviar().addEventListener('click', enviar);
    el.linhas().addEventListener('click', async ev => {
      const botao = ev.target.closest('[data-copiar]');
      if (botao) return copiar(mensagens[botao.dataset.copiar].texto, botao);
      if (!ev.target.closest('[data-parar]')) return;
      try { await fetch(`/api/agentes/${id}/parar`, { method: 'POST' }); } catch (e) {}
      atualizar();
    });
    el.texto().addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); }
    });
    document.querySelectorAll('.cv-op').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('.cv-op').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      modo = b.dataset.modo;
    }));
    $('cv-mic').addEventListener('click', ligarMic);
    $('cv-projeto').addEventListener('change', e => {
      localStorage.setItem('projeto:' + quem, e.target.value);
      usarProjeto(e.target.value);
      atualizar();
    });
    $('cv-ouvir').addEventListener('click', () => {
      ouvir = !ouvir;
      $('cv-ouvir').classList.toggle('on', ouvir);
      if (!ouvir && 'speechSynthesis' in window) speechSynthesis.cancel();
    });
    $('cv-nova').addEventListener('click', async () => {
      try { await fetch(`/api/agentes/${id}/limpar`, { method: 'POST' }); } catch (e) {}
      ultimoHtml = ''; el.linhas().innerHTML = ''; atualizar();
    });
    $('cv-clipe').addEventListener('click', () => $('cv-arquivo').click());
    $('cv-arquivo').addEventListener('change', e => { juntar(e.target.files); e.target.value = ''; });
    $('cv-anexos').addEventListener('click', e => {
      if (e.target.dataset.tirar != null) { anexos.splice(Number(e.target.dataset.tirar), 1); pintarAnexos(); }
    });
    document.addEventListener('paste', e => {
      if (!aberto() || !e.clipboardData.files.length) return;
      e.preventDefault();
      juntar(e.clipboardData.files);
    });
    el.painel().addEventListener('dragover', e => e.preventDefault());
    el.painel().addEventListener('drop', e => { e.preventDefault(); juntar(e.dataTransfer.files); });
  }

  return { abrir, fechar, aberto, ligarEventos, atualizar, rechecar };
})();
