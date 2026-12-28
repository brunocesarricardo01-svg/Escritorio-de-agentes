/* ===========================================================
   espelho.js — o ano mês a mês: nossa apuração × guia do contador.

   Os XML/ZIP do ano entram por uma pasta só; cada nota vai para a
   empresa certa pelo CNPJ. A prévia da guia NÃO é documento de
   pagamento: a guia oficial sai do PGDAS-D.
   =========================================================== */
const fs = require('fs');
const path = require('path');
const os = require('os');

module.exports = (ROOT, EMPRESAS, entrada = path.join(os.homedir(), 'Documents', 'Empresas GFI', '_ENTRADA XML')) => {
  const ARQ = path.join(ROOT, 'data', 'espelho.json');
  const ler = () => {
    try { return JSON.parse(fs.readFileSync(ARQ, 'utf8')); }
    catch (e) { if (e.code === 'ENOENT') return {}; throw e; }
  };
  const c2 = v => Math.round(v * 100) / 100;

  /** importa tudo que estiver na pasta; o que foi aceito vai para "importados" */
  function importar() {
    fs.mkdirSync(path.join(entrada, 'importados'), { recursive: true });
    const r = { arquivos: 0, vendas: 0, compras: 0, semDono: [] };
    const arquivos = fs.readdirSync(entrada, { recursive: true })
      .filter(f => /\.(xml|zip)$/i.test(f) && !String(f).startsWith('importados'));
    for (const f of arquivos) {
      const cheio = path.join(entrada, f), dados = fs.readFileSync(cheio).toString('base64');
      let aceito = 0;
      for (const e of EMPRESAS.listar()) {
        try {
          const x = EMPRESAS.receber(e.id, path.basename(f), dados);
          r.vendas += x.vendas; r.compras += x.compras;
          aceito += x.vendas + x.compras + x.cancelamentos;
        } catch (erro) { /* arquivo inválido para esta empresa */ }
      }
      if (!aceito) { r.semDono.push(path.basename(f)); continue; }
      fs.renameSync(cheio, path.join(entrada, 'importados', Date.now() + '-' + path.basename(f)));
      r.arquivos++;
    }
    return r;
  }

  /** vence no dia 20 do mês seguinte; no fim de semana, passa para segunda */
  function vencimento(mes) {
    const [a, m] = mes.split('-').map(Number);
    const d = new Date(Date.UTC(a, m, 20));
    while (d.getUTCDay() % 6 === 0) d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  }

  /** guias de DAS que o contador publicou (lidas do Nibo), por mês */
  function guiasDoContador(cnpj) {
    let d;
    try { d = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'nibo.json'), 'utf8')); } catch (e) { return {}; }
    const empresa = d.empresas.find(e => e.cnpj === cnpj), r = {};
    for (const x of (empresa ? empresa.docs : [])) {
      if (!/^DAS\b/i.test(x.nome) || !/^\d{2}\/\d{4}$/.test(x.competencia) || x.valor == null) continue;
      const mes = x.competencia.slice(3) + '-' + x.competencia.slice(0, 2);
      r[mes] = c2((r[mes] || 0) + x.valor);
    }
    return r;
  }

  function ano(cnpj, qual) {
    const e = EMPRESAS.listar().find(x => x.id === cnpj);
    if (!e) throw new Error('empresa não cadastrada');
    const com = EMPRESAS.apurar(cnpj).meses, salvos = ler()[cnpj] || {}, guias = guiasDoContador(cnpj);
    const receitas = {};
    for (const m of com) receitas[m] = EMPRESAS.apurar(cnpj, m).receitaLiquida;

    const meses = [];
    for (let n = 1; n <= 12; n++) {
      const mes = `${qual}-${String(n).padStart(2, '0')}`, s = salvos[mes] || {};
      // RBT12: informado no mês > somado dos XML (só com os 12 meses completos) > cadastro
      const antes = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(qual, n - 2 - i, 1)).toISOString().slice(0, 7));
      const completos = antes.every(m => receitas[m] > 0);
      const rbt12 = s.rbt12 || (completos ? c2(antes.reduce((t, m) => t + receitas[m], 0)) : e.rbt12) || 0;
      const origem = s.rbt12 ? (s.origem || 'informado') : completos ? 'somado dos XML' : rbt12 ? 'do cadastro' : '';
      const r = com.includes(mes) ? EMPRESAS.apurar(cnpj, mes, rbt12) : null;
      const contador = guias[mes] == null ? null : guias[mes];
      const nosso = r && r.notasVenda && r.das ? r.das.valor : null;
      const diferenca = nosso != null && contador != null ? c2(nosso - contador) : null;
      meses.push({
        mes, vendas: r ? r.notasVenda : 0, receita: r ? r.receitaLiquida : 0, compras: r ? r.compras : 0,
        rbt12, origem, contador, nosso, diferenca, vence: vencimento(mes),
        composicao: r && r.das ? r.das.composicao || [] : [], aliquota: r && r.das ? r.das.aliquotaEfetiva : null,
        situacao: !r || !r.notasVenda ? (contador != null ? 'faltam XML' : '')
          : nosso == null ? 'falta RBT12' : contador == null ? 'sem guia do contador'
            : Math.abs(diferenca) <= 0.5 ? 'confere' : 'diverge'
      });
    }
    return { empresa: e.nome, cnpj, ano: qual, entrada, meses };
  }

  function guardar(cnpj, mes, rbt12) {
    if (!/^\d{4}-\d{2}$/.test(mes)) throw new Error('mês inválido');
    const d = ler(), v = Number(String(rbt12).replace(/\./g, '').replace(',', '.')) || 0;
    d[cnpj] = d[cnpj] || {};
    if (v > 0) d[cnpj][mes] = { rbt12: v, origem: 'informado' }; else delete d[cnpj][mes];
    fs.writeFileSync(ARQ, JSON.stringify(d, null, 1));
  }

  return { importar, ano, guardar, vencimento, guiasDoContador };
};
