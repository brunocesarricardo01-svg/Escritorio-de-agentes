/* ===========================================================
   nibo.js — documentos que o contador publica no Nibo.

   Usa a integração oficial (MCP) pelo Claude Code, liberando só as
   duas ferramentas de leitura. Os valores vêm do retorno bruto da
   ferramenta, nunca reescritos pela IA.
   Autorização (uma vez): claude mcp login nibo
   =========================================================== */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const URL_MCP = 'https://mcp-portaldocliente.nibo.com.br/mcp';
const LER = ['mcp__nibo__listar_empresas', 'mcp__nibo__listar_documentos_recebidos'];
const NUNCA = ['mcp__nibo__marcar_documento_pago', 'mcp__nibo__desmarcar_documento_pago',
  'mcp__nibo__enviar_mensagem_atendimento', 'mcp__nibo__baixar_documento_recebido',
  'mcp__nibo__listar_atendimentos', 'mcp__nibo__listar_mensagens_atendimento'];

module.exports = (ROOT, claudeBin, EMPRESAS, avisar) => {
  const ARQ = path.join(ROOT, 'data', 'nibo.json');
  const CFG = path.join(ROOT, 'data', 'nibo-mcp.json');
  let rodando = null, erro = '';

  const ler = () => { try { return JSON.parse(fs.readFileSync(ARQ, 'utf8')); } catch (e) { return { quando: 0, empresas: [] }; } };

  /** roda o Claude e devolve o retorno bruto de cada ferramenta chamada */
  function chamar() {
    fs.mkdirSync(path.dirname(CFG), { recursive: true });
    fs.writeFileSync(CFG, JSON.stringify({ mcpServers: { nibo: { type: 'http', url: URL_MCP } } }));
    const pedido = 'Chame listar_empresas. Depois, para CADA empresa retornada, chame listar_documentos_recebidos ' +
      'com quantidade 200. Ao terminar responda apenas: ok';
    return new Promise((ok, falha) => {
      const p = spawn(claudeBin, ['-p', '--model', 'haiku', '--setting-sources', 'project,local',
        '--strict-mcp-config', '--mcp-config', CFG, '--tools', '',
        '--allowedTools', LER.join(','), '--disallowedTools', NUNCA.join(','),
        '--output-format', 'stream-json', '--verbose'],
        { cwd: ROOT, env: { ...process.env, MAX_MCP_OUTPUT_TOKENS: '200000' }, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
      let s = '';
      const prazo = setTimeout(() => p.kill(), 240000);
      p.stdout.setEncoding('utf8');
      p.stdout.on('data', d => s += d);
      p.stdin.on('error', () => {});
      p.on('error', e => { clearTimeout(prazo); falha(e); });
      p.on('close', () => { clearTimeout(prazo); ok(s); });
      p.stdin.end(pedido, 'utf8');
    });
  }

  function interpretar(saida) {
    const chamadas = {}, empresas = new Map(), docs = new Map();
    for (const linha of saida.split('\n')) {
      let m;
      try { m = JSON.parse(linha); } catch (e) { continue; }
      for (const c of (m.message && Array.isArray(m.message.content) ? m.message.content : [])) {
        if (c.type === 'tool_use') chamadas[c.id] = c;
        if (c.type !== 'tool_result' || c.is_error || !chamadas[c.tool_use_id]) continue;
        const texto = Array.isArray(c.content) ? c.content.map(x => x.text || '').join('') : String(c.content);
        let j;
        try { j = JSON.parse(texto); } catch (e) { continue; }
        const uso = chamadas[c.tool_use_id];
        if (uso.name === LER[0]) for (const e of j) empresas.set(e.customerId, e);
        if (uso.name === LER[1] && Array.isArray(j.items)) docs.set(uso.input.empresaId, j);
      }
    }
    if (!empresas.size) throw new Error('o Nibo não respondeu. Se persistir, autorize de novo: claude mcp login nibo');
    return [...empresas.values()].map(e => {
      const d = docs.get(e.customerId);
      return {
        nome: e.name, cnpj: e.cnpj, contador: e.accountantName, lida: !!d, incompleta: !!(d && d.hasMore),
        // código de barras, Pix e nome de arquivo ficam só no Nibo
        docs: (d ? d.items : []).map(x => ({
          id: x.id, nome: x.name, setor: x.departmentName || '', competencia: x.accrual || '',
          enviado: x.sentDate || '', vence: x.dueDate || '', valor: x.value == null ? null : x.value,
          pagar: !!x.isPayment, pago: !!x.isPaid, vencido: !!x.isOverdue, visto: !!x.viewed
        }))
      };
    });
  }

  const dias = vence => Math.round((new Date(vence + 'T12:00:00') - new Date(new Date().toDateString()) - 43200000) / 86400000);

  /** um lembrete por dia, no celular configurado em Avisos */
  function lembrar(empresas, antes) {
    const hoje = new Date().toDateString();
    if (antes.lembrado === hoje) return antes.lembrado;
    const linhas = [];
    for (const e of empresas) {
      const abertos = e.docs.filter(d => d.pagar && !d.pago && d.vence);
      const venc = abertos.filter(d => dias(d.vence) < 0).length;
      const perto = abertos.filter(d => dias(d.vence) >= 0 && dias(d.vence) <= 3).length;
      if (venc || perto) linhas.push(`${e.nome}: ${venc} vencido(s), ${perto} vencendo em 3 dias`);
    }
    if (linhas.length && avisar) avisar('Entregas do contador', linhas.join('\n'));
    return hoje;
  }

  function atualizar() {
    if (rodando) return rodando;
    erro = '';
    rodando = chamar().then(saida => {
      const antes = ler(), empresas = interpretar(saida);
      fs.writeFileSync(ARQ, JSON.stringify({ quando: Date.now(), lembrado: lembrar(empresas, antes), empresas }));
    }).catch(e => { erro = e.message; }).finally(() => { rodando = null; });
    return rodando;
  }

  /** guia de DAS do contador ao lado da nossa estimativa, por competência */
  function comparar(cnpj, docs) {
    let base;
    try { base = EMPRESAS.apurar(cnpj); } catch (e) { return []; }   // empresa fora do escritório
    return docs.filter(d => /^DAS\b/i.test(d.nome) && /^\d{2}\/\d{4}$/.test(d.competencia)).slice(0, 6).map(d => {
      const mes = d.competencia.slice(3) + '-' + d.competencia.slice(0, 2);
      const r = base.meses.includes(mes) ? EMPRESAS.apurar(cnpj, mes) : null;
      const nosso = r && r.das ? r.das.valor : null;
      return {
        mes, contador: d.valor, nosso, receita: r ? r.receita : null,
        implicita: nosso == null && r && r.receitaLiquida && d.valor ? Math.round(d.valor / r.receitaLiquida * 10000) / 100 : null,
        motivo: nosso != null ? '' : !r || !r.notasVenda ? 'sem XML de venda neste mês' : 'informe regime e receita de 12 meses'
      };
    });
  }

  function estado() {
    const d = ler();
    return {
      quando: d.quando, atualizando: !!rodando, erro,
      empresas: d.empresas.map(e => ({ ...e, comparacao: comparar(e.cnpj, e.docs) }))
    };
  }

  // depois da primeira leitura, mantém sozinho: a cada 12 horas
  setInterval(() => { const q = ler().quando; if (q && Date.now() - q > 12 * 3600000) atualizar(); }, 30 * 60000).unref();

  return { estado, atualizar, interpretar };
};
