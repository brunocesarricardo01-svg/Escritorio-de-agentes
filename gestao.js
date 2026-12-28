/* ===========================================================
   gestao.js — o fechamento do mês de cada loja, lido da Central
   de Lojas (só leitura), ao lado das notas e da guia do contador.
   As vendas do PDV (Saipos) vêm de data/pdv.json, por mês e CNPJ.

   "Recebido" é a soma dos canais de venda do fechamento (o que
   caiu no banco); "faturado" é o que há de XML de venda aqui.
   =========================================================== */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const CANAIS = { ifood_repasse: 'iFood (repasse)', ifoodcom: 'iFood.com', '99food': '99Food', cartao: 'Cartão', vales: 'Vales', dinheiro: 'Dinheiro', pix: 'Pix' };
const c2 = v => Math.round(v * 100) / 100;
const reais = v => v == null ? 'sem dado' : 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2 });

/** o que merece lembrete hoje; só quantidades, sem valores nem nomes */
function lembrete(lojas) {
  return lojas.filter(l => !l.semExtrato).map(l => {
    const p = [];
    if (l.ddaHoje) p.push(l.ddaHoje + ' boleto(s) vencem hoje');
    if (l.ddaVenc) p.push(l.ddaVenc + ' vencido(s) em aberto');
    if (l.atraso >= 2) p.push('extrato parado há ' + l.atraso + ' dias');
    return p.length ? l.nome + ': ' + p.join(', ') : '';
  }).filter(Boolean).join('. ');
}

/** vendas do mês no PDV, com o quanto saiu com nota */
function doPdv(cwd, mes, cnpj) {
  let p;
  try { p = JSON.parse(fs.readFileSync(path.join(cwd, 'data', 'pdv.json'), 'utf8'))[mes]?.[cnpj]; }
  catch (e) { if (e.code !== 'ENOENT') console.error('data/pdv.json:', e.message); }
  return p ? { ...p, coberto: p.vendido ? Math.round(p.comNota / p.vendido * 1000) / 10 : null } : null;
}

/** recebido x faturado de um fechamento */
function cruzar(fechamento, faturado) {
  const canais = Object.entries(fechamento.canais || {}).filter(([, v]) => Number(v) > 0)
    .map(([k, v]) => ({ nome: CANAIS[k] || k, valor: c2(Number(v)) })).sort((a, b) => b.valor - a.valor);
  const recebido = canais.length ? c2(canais.reduce((s, x) => s + x.valor, 0)) : null;
  const coberto = recebido && faturado != null ? Math.round(faturado / recebido * 1000) / 10 : null;
  return { canais, recebido, faturado, coberto, falta: coberto != null && coberto < 90 ? c2(recebido - faturado) : null };
}

module.exports = ({ claudeBin, cwd, EMPRESAS, ESPELHO, buscar, buscarAviso, buscarPagar, avisar }) => {
  let cache = { quando: 0, dados: null }, doDia = { quando: 0, dados: null };

  /** saldo, boletos do DDA e pendências de cada loja, como estão agora */
  async function hoje() {
    if (doDia.dados && Date.now() - doDia.quando < 120000) return doDia.dados;
    const d = await buscarAviso();
    if (!d || !d.ok || !d.lojas) throw new Error((d && (d.erro || d.motivo)) || 'a Central de Lojas não respondeu');
    // enquanto a leitura de contas não for publicada na Central, vem sem a lista: fica null
    const p = buscarPagar ? await buscarPagar().catch(() => null) : null;
    const contas = p && p.ok && Array.isArray(p.contas) ? p.contas : null;
    doDia = { quando: Date.now(), dados: { data: d.data, texto: d.texto, lojas: d.lojas, contas } };
    return doDia.dados;
  }

  /** um lembrete por dia, a partir das 8h */
  async function lembrar(agora = new Date()) {
    const arq = path.join(cwd, 'data', 'gestao.json'), dia = agora.toLocaleDateString('sv-SE');
    if (agora.getHours() < 8) return;
    try { if (JSON.parse(fs.readFileSync(arq, 'utf8')).lembrado === dia) return; } catch (e) { /* primeira vez */ }
    const texto = lembrete((await hoje()).lojas);
    if (texto) avisar('Lojas hoje', texto);
    fs.writeFileSync(arq, JSON.stringify({ lembrado: dia }));
  }
  if (avisar) {
    const rodar = () => lembrar().catch(() => {});   // sem rede: tenta de novo depois
    setTimeout(rodar, 20000).unref();
    setInterval(rodar, 1800000).unref();
  }

  async function fechamentos() {
    if (cache.dados && Date.now() - cache.quando < 120000) return cache.dados;
    const d = await buscar();
    if (!d || !d.ok) throw new Error((d && (d.erro || d.motivo)) || 'a Central de Lojas não respondeu');
    cache = { quando: Date.now(), dados: d };
    return d;
  }

  async function mes(qual) {
    const d = await fechamentos();
    const meses = [...new Set(d.lojas.flatMap(l => l.fechamentos.map(f => f.mes)))].sort().reverse();
    const escolhido = meses.includes(qual) ? qual : meses[0] || '';
    const cadastradas = EMPRESAS.listar();
    const lojas = d.lojas.map(l => {
      const cnpj = String(l.cnpj || '').replace(/\D/g, '');
      const f = l.fechamentos.find(x => x.mes === escolhido);
      const base = { loja: l.loja, nome: l.nome, cnpj, cadastrada: cadastradas.some(e => e.id === cnpj) };
      base.pdv = doPdv(cwd, escolhido, cnpj);
      if (!f) return { ...base, status: 'sem fechamento' };
      let faturado = null, notas = 0;
      if (base.cadastrada && EMPRESAS.apurar(cnpj).meses.includes(escolhido)) {
        const r = EMPRESAS.apurar(cnpj, escolhido);
        if (r.notasVenda) { faturado = r.receitaLiquida; notas = r.notasVenda; }
      }
      const guia = ESPELHO.guiasDoContador(cnpj)[escolhido];
      return {
        ...base, status: f.status, ...cruzar(f, faturado), notas, das: guia == null ? null : guia,
        saldoIni: f.saldoIni, saldoFim: f.saldoFim, movimento: f.movimento, entradas: f.entradas, saidas: f.saidas,
        ressalvas: f.ressalvas || []
      };
    });
    return { mes: escolhido, meses, geradoEm: d.geradoEm, lojas };
  }

  const escritos = new Map();
  /** análise dos setores; vão só números e ressalvas, sem o que está entre parênteses (nomes) */
  async function analise(qual) {
    const d = await mes(qual);
    const dados = d.lojas.map(l => `${l.nome}: ${l.status}. Recebido por canais de venda: ${reais(l.recebido)}. ` +
      `Notas de venda no escritório: ${l.faturado == null ? 'nenhum XML importado' : `${reais(l.faturado)} (${l.notas} notas)`}. ` +
      (l.pdv ? `Vendido no PDV: ${reais(l.pdv.vendido)} (${l.pdv.pedidos} pedidos), dos quais ${reais(l.pdv.comNota)} com nota. ` : '') +
      `DAS do contador: ${reais(l.das)}. Saldo final: ${reais(l.saldoFim)}. ` +
      `Ressalvas: ${(l.ressalvas || []).map(t => t.replace(/\([^)]*\)/g, '')).join('; ') || 'nenhuma'}`).join('\n');
    const pedido = `Você é a gestão de um escritório contábil analisando o fechamento ${d.mes} de um grupo de lojas. Use só os dados abaixo. ` +
      'Responda em português, no máximo 180 palavras, em três blocos curtos: "Riscos", "Falta para fechar" e "Fazer nesta semana". ' +
      'Diferença entre recebido e notas é algo a conferir, não prova de omissão. Falta de XML aqui não significa que a nota não foi emitida; já o valor com nota informado pelo PDV é o que de fato foi emitido. Não invente valores.\n\n' + dados;
    if (escritos.has(pedido)) return escritos.get(pedido);
    const promessa = new Promise((ok, erro) => {
      const p = spawn(claudeBin, ['-p', '--output-format', 'json', '--model', 'sonnet', '--effort', 'low',
        '--setting-sources', 'project,local', '--strict-mcp-config', '--disable-slash-commands', '--tools', ''],
        { cwd, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
      let s = '';
      const prazo = setTimeout(() => p.kill(), 90000);
      p.stdout.setEncoding('utf8');
      p.stdout.on('data', x => s += x);
      p.stdin.on('error', () => {});
      p.on('error', x => { clearTimeout(prazo); erro(x); });
      p.on('close', () => {
        clearTimeout(prazo);
        let j = null;
        try { j = JSON.parse(s); } catch (x) { /* sem saída */ }
        if (!j || j.is_error || !j.result) return erro(new Error('a análise não saiu; tente de novo'));
        ok(j.result);
      });
      p.stdin.end(pedido, 'utf8');
    });
    escritos.set(pedido, promessa);
    promessa.catch(() => escritos.delete(pedido));
    return promessa;
  }

  return { mes, analise, hoje, lembrar };
};
Object.assign(module.exports, { cruzar, lembrete });
