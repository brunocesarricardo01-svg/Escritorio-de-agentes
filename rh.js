/* ===========================================================
   rh.js — funcionários, escala 5x2 e holerite.

   Dados em data/rh/ (fora do git: têm dados pessoais).
   Regras conferidas com os holerites de 11/2026 do contador:
   divisor 220, INSS 2026 truncado faixa a faixa, DSR sobre
   variáveis, VT 6% do salário base e FGTS 8%.
   =========================================================== */
const fs = require('fs');
const path = require('path');

const INSS = { 2026: [[1621.00, 0.075], [2902.84, 0.09], [4354.27, 0.12], [8475.55, 0.14]] };
const c2 = v => Math.round(v * 100) / 100;
const chao = v => Math.floor(v * 100 + 1e-7) / 100;

function inss(base, ano) {
  let antes = 0, total = 0;
  for (const [teto, aliq] of INSS[ano]) {
    if (base > antes) total += chao((Math.min(base, teto) - antes) * aliq);
    antes = teto;
  }
  return c2(total);
}

function pascoa(a) {
  const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
  const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
  const j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j;
  const mes = 3 + Math.floor((l + 40) / 44);
  return new Date(Date.UTC(a, mes - 1, l + 28 - 31 * Math.floor(mes / 4)));
}

/** dias úteis e domingos+feriados nacionais do mês, para o DSR (sábado é dia útil) */
function calendario(mes) {
  const [a, m] = mes.split('-').map(Number);
  const fer = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'];
  fer.push(new Date(pascoa(a) - 2 * 86400000).toISOString().slice(5, 10));   // Sexta-feira Santa
  let uteis = 0, descanso = 0;
  for (let d = 1; d <= new Date(Date.UTC(a, m, 0)).getUTCDate(); d++) {
    const dia = new Date(Date.UTC(a, m - 1, d));
    if (dia.getUTCDay() === 0 || fer.includes(dia.toISOString().slice(5, 10))) descanso++; else uteis++;
  }
  return { uteis, descanso };
}

/** lançamentos do mês -> holerite completo */
function holerite(func, mes, l) {
  const ano = Number(mes.slice(0, 4));
  if (!INSS[ano]) throw new Error('ainda não tenho a tabela de INSS de ' + ano);
  const n = k => Math.max(0, Number(l[k]) || 0);
  const salario = Number(func.salario), hora = salario / 220, cal = calendario(mes);
  const noturnas = n('noturnas');
  const prov = [], desc = [];
  const por = (lista, nome, ref, valor) => { if (valor > 0) lista.push({ nome, ref, valor: c2(valor) }); };

  const vNoturnas = c2(noturnas * hora);
  por(prov, 'Horas normais', c2(220 - noturnas), c2(salario - vNoturnas));
  por(prov, 'Horas noturnas', noturnas, vNoturnas);
  const he80 = c2(n('he80') * hora * 1.8), he100 = c2(n('he100') * hora * 2), adic = chao(noturnas * hora * 0.2);
  por(prov, 'Horas extras 80%', n('he80'), he80);
  por(prov, 'Horas extras 100%', n('he100'), he100);
  por(prov, 'Adicional noturno', noturnas, adic);
  const dsr = v => c2(v / cal.uteis * cal.descanso);
  por(prov, 'Reflexo extras no DSR', '', dsr(he80 + he100));
  por(prov, 'Reflexo adicional noturno no DSR', '', dsr(adic));
  const faltas = c2(n('faltas') * hora);
  const base = c2(prov.reduce((s, x) => s + x.valor, 0) - faltas);
  por(prov, 'Vale alimentação', '', n('va'));

  const vInss = inss(base, ano);
  por(desc, 'Desconto vale refeição', '', n('vr'));
  por(desc, 'INSS', '', vInss);
  por(desc, 'Adiantamento salarial', '', n('adiantamento'));
  por(desc, 'Faltas (horas)', n('faltas'), faltas);
  por(desc, 'Vale transporte (6%)', '', l.vt === false ? 0 : c2(salario * 0.06));

  const total = lista => c2(lista.reduce((s, x) => s + x.valor, 0));
  const vencimentos = total(prov), descontos = total(desc);
  return {
    mes, ...cal, proventos: prov, descontos: desc, vencimentos, totalDescontos: descontos,
    liquido: c2(vencimentos - descontos), baseInss: base, inss: vInss, fgts: chao(base * 0.08),
    aviso: base > 5000 ? 'Salário acima de R$ 5.000: o IRRF não é calculado aqui, confira.' : ''
  };
}

const minutos = h => { const m = /^(\d{1,2}):(\d{2})$/.exec(h || ''); return m ? +m[1] * 60 + +m[2] : null; };
const dur = (a, b) => (b - a + 1440) % 1440;

/** jornada do funcionário em escala 5x2 e o que foge da CLT */
function jornada(f) {
  const [e, s, i, v] = [f.entrada, f.saida, f.intervaloIni, f.intervaloFim].map(minutos);
  if (e == null || s == null) return { dia: null, semana: null, alertas: ['horário não informado'] };
  const intervalo = i == null || v == null ? 0 : dur(i, v);
  const dia = (dur(e, s) - intervalo) / 60, semana = dia * 5, alertas = [];
  if (dia > 6 && intervalo < 60) alertas.push('intervalo menor que 1h (CLT art. 71)');
  if (intervalo > 120) alertas.push(`intervalo de ${(intervalo / 60).toFixed(1).replace('.', ',')}h: acima de 2h só com acordo escrito ou convenção (CLT art. 71)`);
  if (semana > 44) alertas.push(`${(semana - 44).toFixed(1).replace('.', ',')}h acima das 44h semanais`);
  if (dia > 10) alertas.push('mais de 10h de trabalho por dia');
  if ((f.folgas || []).length !== 2) alertas.push('escolha os 2 dias de folga da escala 5x2');
  return { dia: c2(dia), semana: c2(semana), alertas };
}

module.exports = ROOT => {
  const ARQ = path.join(ROOT, 'data', 'rh', 'rh.json');
  const ler = () => {
    try { return JSON.parse(fs.readFileSync(ARQ, 'utf8')); }
    catch (e) { if (e.code === 'ENOENT') return { funcionarios: [] }; throw e; }
  };
  const gravar = d => { fs.mkdirSync(path.dirname(ARQ), { recursive: true }); fs.writeFileSync(ARQ, JSON.stringify(d, null, 1)); };

  function estado(mes) {
    return {
      mes, funcionarios: ler().funcionarios.map(f => {
        const l = (f.meses || {})[mes];
        return { ...f, jornada: jornada(f), lancamento: l || null, holerite: l ? holerite(f, mes, l) : null };
      })
    };
  }

  function salvar(b) {
    const d = ler();
    let f = d.funcionarios.find(x => x.id === b.id);
    const campo = k => String(b[k] == null ? (f && f[k]) || '' : b[k]).trim().slice(0, 120);
    const novo = {};
    for (const k of ['empresa', 'nome', 'cargo', 'cbo', 'cpf', 'admissao', 'saidaEm', 'entrada', 'saida', 'intervaloIni', 'intervaloFim']) novo[k] = campo(k);
    novo.empresa = novo.empresa.replace(/\D/g, '');
    novo.salario = c2(Number(String(b.salario != null ? b.salario : f && f.salario).replace(',', '.')) || 0);
    novo.folgas = (Array.isArray(b.folgas) ? b.folgas : (f && f.folgas) || []).map(Number).filter(x => x >= 0 && x <= 6).slice(0, 2);
    if (novo.empresa.length !== 14 || !novo.nome || !novo.salario) throw new Error('preciso de empresa, nome e salário');
    if (!f) { f = { id: 'f' + Date.now().toString(36), meses: {} }; d.funcionarios.push(f); }
    Object.assign(f, novo);
    gravar(d);
    return f.id;
  }

  /** guarda as variáveis do mês e, se informado, o líquido do contador */
  function lancar(id, mes, l) {
    if (!/^\d{4}-\d{2}$/.test(mes)) throw new Error('mês inválido');
    const d = ler(), f = d.funcionarios.find(x => x.id === id);
    if (!f) throw new Error('funcionário não encontrado');
    const limpo = {};
    for (const k of ['he80', 'he100', 'noturnas', 'faltas', 'va', 'vr', 'adiantamento', 'contador'])
      limpo[k] = Number(String(l[k] || 0).replace(',', '.')) || 0;
    limpo.vt = l.vt !== false;
    holerite(f, mes, limpo);      // recusa antes de gravar
    f.meses = { ...f.meses, [mes]: limpo };
    gravar(d);
  }

  /** o quadro de pessoal em texto, para o setor de RH estudar (sem CPF, só o primeiro nome) */
  function resumo(empresas) {
    const lerJson = (arq, padrao) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'data', arq), 'utf8')); } catch (e) { return padrao; } };
    const nome = id => (empresas.find(e => e.id === id) || {}).nome || id;
    const hoje = new Date().toLocaleDateString('sv');
    const saiu = f => !!f.saidaEm && f.saidaEm <= hoje;
    const descrever = f => {
      const j = jornada(f), mes = Object.keys(f.meses || {}).sort().pop();
      let pago = 'sem lançamento de mês';
      if (mes) {
        const l = f.meses[mes], h = holerite(f, mes, l);
        pago = `${mes}: extras ${l.he80 || 0}h a 80% e ${l.he100 || 0}h a 100%, noturnas ${l.noturnas || 0}h, faltas ${l.faltas || 0}h, ` +
          `vale-alimentação ${l.va || 0}, vencimentos ${h.vencimentos}, líquido ${h.liquido}, FGTS ${h.fgts}`;
      }
      return `- ${String(f.nome).split(' ')[0]} | ${nome(f.empresa)} | ${f.cargo} (CBO ${f.cbo}) | salário ${f.salario} | admissão ${f.admissao}` +
        `${f.saidaEm ? ' | saída em ' + f.saidaEm : ''} | ${pago} | jornada: ${j.alertas.join('; ') || 'sem alerta'}`;
    };
    const todos = ler().funcionarios, ativos = todos.filter(f => !saiu(f)), fora = todos.filter(saiu);
    const folha = ativos.reduce((t, f) => t + (Number(f.salario) || 0), 0).toFixed(2);
    const linhas = [`ATIVOS HOJE: ${ativos.length}, soma dos salários ${folha}`, ...ativos.map(descrever),
      '', `DESLIGADOS (não entram em custo nem em escala): ${fora.length}`, ...fora.map(descrever)];
    const docs = lerJson('nibo.json', { empresas: [] }).empresas.map(e => {
      const d = e.docs.filter(x => /RESCIS|FGTS MENSAL/i.test(x.nome) && x.valor != null).map(x => `${x.competencia} ${x.nome}: ${x.valor}`);
      return d.length ? `${e.nome}: ${d.join('; ')}` : '';
    }).filter(Boolean);
    let notas = '';
    try { notas = fs.readFileSync(path.join(ROOT, 'data', 'rh', 'estudo-notas.md'), 'utf8').trim(); } catch (e) { /* sem anotações */ }
    return ['QUADRO CADASTRADO (pode estar incompleto):', ...linhas, '', 'DOCUMENTOS DO CONTADOR (rescisões e FGTS):', ...docs,
      notas ? '\nPONTOS JÁ LEVANTADOS:\n' + notas : ''].join('\n');
  }

  return { estado, salvar, lancar, resumo };
};
Object.assign(module.exports, { holerite, inss, jornada, calendario });
