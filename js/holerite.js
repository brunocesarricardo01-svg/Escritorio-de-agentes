/* Recibo de pagamento de salário no layout usual de mercado (A4, via da empresa e via do empregado).
   Não há modelo oficial obrigatório: a lei exige o recibo (CLT art. 464) e a discriminação das verbas. */
(() => {
  const COD = { 'Horas normais': '001', 'Horas noturnas': '002', 'Horas extras 80%': '010', 'Horas extras 100%': '011',
    'Adicional noturno': '020', 'Reflexo extras no DSR': '030', 'Reflexo adicional noturno no DSR': '031', 'Vale alimentação': '040',
    'Desconto vale refeição': '501', 'INSS': '502', 'Adiantamento salarial': '503', 'Faltas (horas)': '504', 'Vale transporte (6%)': '505' };
  const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = v => Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const data = s => /^\d{4}-\d{2}-\d{2}/.test(s || '') ? s.slice(0, 10).split('-').reverse().join('/') : (s || '');
  const doc = (s, m) => { const d = String(s || '').replace(/\D/g, ''); return d.length === m.replace(/[^#]/g, '').length ? m.replace(/#/g, (() => { let i = 0; return () => d[i++]; })()) : (s || ''); };
  const campo = (rotulo, valor, cls = '') => `<div class="c ${cls}"><small>${rotulo}</small><b>${e(valor) || '&nbsp;'}</b></div>`;

  window.reciboSalario = (empresa, f, h, mes) => {
    const [a, m] = mes.split('-');
    const nomeMes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'][m - 1];
    const linhas = [...h.proventos.map(i => [i, 'p']), ...h.descontos.map(i => [i, 'd'])]
      .map(([i, t]) => `<tr><td>${COD[i.nome] || ''}</td><td>${e(i.nome)}</td><td class="n">${i.ref === '' ? '' : num(i.ref)}</td><td class="n">${t === 'p' ? num(i.valor) : ''}</td><td class="n">${t === 'd' ? num(i.valor) : ''}</td></tr>`).join('');
    const via = quem => `<section class="via">
      <div class="f">${campo('Empregador', empresa.nome, 'g')}${campo('CNPJ', doc(empresa.cnpj, '##.###.###/####-##'))}<div class="c tit"><b>RECIBO DE PAGAMENTO DE SALÁRIO</b><small>${nomeMes} de ${a} · ${quem}</small></div></div>
      <div class="f">${f.matricula ? campo('Matrícula', f.matricula, 'p') : ''}${campo('Nome do funcionário', f.nome, 'g')}${campo('CPF', doc(f.cpf, '###.###.###-##'))}</div>
      <div class="f">${campo('Cargo', f.cargo, 'g')}${campo('CBO', f.cbo)}${campo('Admissão', data(f.admissao))}</div>
      <div class="corpo"><table><thead><tr><th>Cód.</th><th>Descrição</th><th>Referência</th><th>Vencimentos</th><th>Descontos</th></tr></thead><tbody>${linhas}<tr class="resto"><td></td><td></td><td></td><td></td><td></td></tr></tbody></table></div>
      <div class="f"><div class="c g"><small>Mensagens</small></div>${campo('Total de vencimentos', num(h.vencimentos), 'n')}${campo('Total de descontos', num(h.totalDescontos), 'n')}</div>
      <div class="f"><div class="c g"></div>${campo('Líquido a receber (R$)', num(h.liquido), 'n liq')}</div>
      <div class="f">${campo('Salário base', num(f.salario), 'n')}${campo('Base INSS', num(h.baseInss), 'n')}${campo('Base FGTS', num(h.baseInss), 'n')}${campo('FGTS do mês', num(h.fgts), 'n')}${campo('Base IRRF', num(h.baseInss - h.inss), 'n')}${campo('IRRF', 'não calculado', 'n')}</div>
      <div class="ass"><p>Declaro ter recebido a importância líquida discriminada neste recibo.</p><div><span>Data: ____/____/______</span><span class="linha">Assinatura do funcionário</span></div></div>
    </section>`;
    return `<!doctype html><html lang="pt-br"><meta charset="utf-8"><title>Holerite ${e(f.nome)} ${m}-${a}</title><style>
      @page{size:A4;margin:8mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:11px Arial,Helvetica,sans-serif;color:#000;margin:0 auto;max-width:194mm}
      .via{border:1.5px solid #000;height:137mm;display:flex;flex-direction:column;break-inside:avoid}.via+.via{margin-top:6mm}
      .f{display:flex;border-bottom:1px solid #000}.c{flex:1;padding:2px 6px;border-right:1px solid #000;min-width:0}.c:last-child{border-right:0}
      .c small{display:block;font-size:8px;text-transform:uppercase;color:#333}.c b{font-size:11px}.g{flex:3}.p{flex:.6}.n{text-align:right}
      .tit{flex:2.2;text-align:center}.tit b{font-size:12px;display:block}.liq{background:#e8e8e8}.liq b{font-size:14px}
      .corpo{flex:1;display:flex;border-bottom:1px solid #000}table{width:100%;height:100%;border-collapse:collapse}th{font-size:8px;text-transform:uppercase;background:#e8e8e8;border-bottom:1px solid #000;padding:3px}
      td,th{border-right:1px solid #000}td:last-child,th:last-child{border-right:0}td{padding:2px 6px;height:15px}.resto td{height:auto}
      th:nth-child(1){width:9%}th:nth-child(3){width:13%}th:nth-child(4),th:nth-child(5){width:17%}td.n{text-align:right}
      .ass{padding:5px 8px}.ass p{margin:0 0 14px}.ass div{display:flex;justify-content:space-between;align-items:flex-end}.linha{border-top:1px solid #000;padding-top:2px;width:55%;text-align:center}
    </style><body>${via('via do empregador')}${via('via do funcionário')}</body></html>`;
  };
})();
