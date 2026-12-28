/* ===========================================================
   roster.js — quem trabalha aqui.
   BOSSES  : você (sempre em serviço, na Diretoria)
   CATALOG : o time real da GFI, um por setor (fiscal, pessoal,
             societário, contábil, planejamento, relacionamento)
   =========================================================== */
const ROSTER = (() => {

  const KEY = 'escritorio-agentes-v1';

  /* ---------- roupa por departamento ----------
     cor do crachá bate com a identidade visual da sala (mesmo accent das
     placas/piso em world.js), e cada depto tem sua própria chance de
     blazer — Societário/Planejamento mais de terno, o resto mais variado. */
  const DEPT_ACCENT = {
    fiscal: '#9b1c31', planejamento: '#1f6f63', societario: '#6b4a30',
    pessoal: '#b8620a', contabil: '#2b2d31', relacionamento: '#1f5fd0',
    diretoria: '#17181c'
  };
  const BLAZER_CHANCE = { societario: 7, planejamento: 6, diretoria: 8 };  // em 10
  function deptHints(dept, key) {
    const hints = { badgeColor: DEPT_ACCENT[dept] || null };
    const chance = BLAZER_CHANCE[dept];
    if (chance != null) {
      const blazer = (Math.abs(AVATAR.hash(key + 'blz')) % 10) < chance;
      hints.blazer = blazer;
      hints.tie = blazer && (Math.abs(AVATAR.hash(key + 'tie')) % 10) < 6;
    }
    return hints;
  }

  /* ===========================================================
     O DONO — o nome vem de data/config.json ("dono")
     =========================================================== */
  const BOSSES = [
    {
      id: 'boss-1', name: (window.ESCRITORIO && ESCRITORIO.dono) || 'Você', role: 'Dono · Diretoria',
      emoji: '⭐', boss: true, dept: 'diretoria', slotId: 'DIR-1',
      status: 'trabalhando', locked: true,
      source: 'Diretoria', sistema: null,
      brief: 'Quem manda aqui. Sempre em serviço.',
      look: {
        skin: '#d9a17a', hair: '#2a1d14', style: 'curto',
        shirt: '#334155', pants: '#1e293b', shoes: '#15181f',
        glasses: null, beard: null, tattoo: false, cap: false,
        uniforme: false
      }
    }
  ];

  /* ===========================================================
     BANCO DE TALENTOS — o time real da GFI
     'detectado' = tem sistema no registro (data/sistemas.json)
     'sugerido'  = agente da casa; nasce contratado, sem sistema local.
     Nenhum tem 'look' escrito à mão — AVATAR.makeLook(key) já gera uma
     cara e uma roupa determinísticas a partir da própria key.
     =========================================================== */
  const CATALOG = [
    {
      key: 'exemplo', name: 'EXEMPLO', role: 'Agente de demonstração', emoji: '🤖',
      cat: 'detectado', system: 'Agente de exemplo', sistema: 'exemplo', dept: 'fiscal',
      desc: 'Um sistema mínimo que vem junto, na pasta exemplo-agente: sobe na porta 4401 e mostra uma página.',
      why: 'Serve de molde. Clique no computador dele para ver o escritório ligar, embutir e conversar com um sistema. Depois cadastre os seus.'
    },

    /* ---------- FISCAL & TRIBUTÁRIO ---------- */
    { key: 'apuracao-simples-nacional', name: 'Marcos', role: 'Apuração do Simples Nacional', emoji: '🧮', cat: 'sugerido', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Apura o DAS mensal: segrega receitas, calcula alíquota efetiva por anexo e confere o PGDAS-D.',
      why: 'É a apuração mais frequente da casa — todo mês, para cada cliente do Simples.',
      entrega: 'Tabela de receitas segregadas + cálculo passo a passo + alíquota efetiva + DAS por anexo + memória em CSV + checklist de validação contra o PGDAS-D.',
      naoUse: 'Não cobre MEI (Patrícia) nem SPED Fiscal (Diego).' },
    { key: 'apuracao-mei', name: 'Patrícia', role: 'MEI — DAS e DASN-SIMEI', emoji: '🧾', cat: 'sugerido', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Cuida do DAS-MEI, da DASN-SIMEI anual e do controle do limite de R$ 81.000.',
      why: 'Avisa antes do MEI estourar o limite e precisar migrar para ME.',
      entrega: 'Tabela de controle anual + DAS gerado + diagnóstico de risco + carta-aviso ao cliente se o acumulado passar de R$ 65 mil.',
      naoUse: 'Não cobre Simples ME/EPP (Marcos) nem MEI Caminhoneiro (regra própria).' },
    { key: 'icms-iss', name: 'Thiago', role: 'ICMS & ISS', emoji: '🏛️', cat: 'sugerido', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Calcula ICMS (inclusive ST e DIFAL) e ISS, enquadrando o serviço na lista da LC 116.',
      why: 'Dois dos tributos mais sensíveis a erro de alíquota e de município competente.',
      entrega: 'Cálculo passo a passo do ICMS e/ou ISS + base de cálculo + alíquota correta + guia gerada + checklist, com alerta de ST e DIFAL quando for o caso.',
      naoUse: 'Não cobre PIS/COFINS (Carla) nem SPED Fiscal (Diego).' },
    { key: 'pis-cofins', name: 'Carla', role: 'PIS/COFINS', emoji: '📊', cat: 'sugerido', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Apura PIS/COFINS no regime cumulativo e não-cumulativo, com exclusão do ICMS da base (Tema 69 STF).',
      why: 'Crédito de insumo mal aproveitado é dinheiro do cliente ficando na mesa.',
      entrega: 'Cálculo passo a passo + base com exclusão do ICMS (Tema 69) + créditos de insumo identificados + DARF + checklist.',
      naoUse: 'Não cobre a EFD-Contribuições em si (Juliana) nem recuperação de créditos retroativos (Natália).' },
    { key: 'calculo-ipi', name: 'Rodrigo', role: 'Apuração de IPI', emoji: '🏭', cat: 'sugerido', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Apura IPI para indústria e equiparados, com suspensão, drawback e crédito presumido de exportação.',
      why: 'Só entra em cena quando tem indústria no grupo de clientes, mas aí é obrigatório todo mês.',
      entrega: 'Cálculo em Python + apuração mensal (créditos × débitos) + DARF com vencimento + memória em CSV + checklist de 6 itens.',
      naoUse: 'Só entra quando há indústria ou equiparado na carteira de clientes.' },
    { key: 'irpj-csll', name: 'Fernanda', role: 'IRPJ & CSLL', emoji: '📑', cat: 'sugerido', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Apura IRPJ e CSLL em Presumido, Real ou Arbitrado, com adicional e balancete de redução.',
      why: 'Junto com ISS/ICMS, fecha o pacote de tributos sobre o lucro de cada cliente.',
      entrega: 'Cálculo passo a passo + base de cálculo + alíquotas com adicional + DARFs de IRPJ e CSLL + estimativa mensal (Lucro Real) + checklist.',
      naoUse: 'Não decide qual regime é melhor (Alexandre) nem faz ECD/ECF (Igor).' },
    { key: 'sped-fiscal', name: 'Diego', role: 'SPED Fiscal (EFD ICMS/IPI)', emoji: '🗂️', cat: 'sugerido', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Monta e valida o arquivo SPED Fiscal mensal, registro por registro, antes do envio.',
      why: 'Erro no SPED vira intimação meses depois — melhor pegar no validador.',
      entrega: 'Estrutura do arquivo com os blocos preenchidos + lista de pendências + checklist de validação no PVA + cronograma de envio.',
      naoUse: 'Não cobre a EFD-Contribuições (Juliana).' },
    { key: 'efd-contribuicoes', name: 'Juliana', role: 'EFD-Contribuições', emoji: '📂', cat: 'sugerido', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Escritura o PIS/COFINS por CST no EFD-Contribuições e cruza com a DCTFWeb.',
      why: 'É a prova documental da apuração de PIS/COFINS — tem que bater com o que foi pago.',
      entrega: 'Validação por amostragem das NFs + apuração consolidada + cruzamento com a DCTFWeb + checklist de 7 itens.' },
    { key: 'conferencia-guia', name: 'Felipe', role: 'Conferência cruzada de guias', emoji: '✅', cat: 'sugerido', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Confere toda guia antes de sair para o cliente: DAS, DARF, GPS, GIA, DAM — cruzando com a apuração.',
      why: 'É o último freio antes do cliente receber uma guia errada.',
      entrega: 'Tabela de conferência cruzada (apuração × guia × declaração) + lista do que está OK e do que tem problema + plano de correção.',
      naoUse: 'Não apura o tributo em si — chama o especialista de cada um; só confere o que já foi apurado.' },
    { key: 'retencoes-tributarias-tomador', name: 'Renata', role: 'Retenções na nota de serviço', emoji: '📌', cat: 'sugerido', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Calcula IRRF, CSRF, INSS e ISS retidos nas notas de serviço que a casa toma.',
      why: 'Quem paga o prestador é quem responde pela retenção — não dá pra errar.',
      entrega: 'Cálculo com cada retenção identificada + DARFs prontos + valor líquido a pagar + comprovante ao prestador + evento no Reinf.' },

    /* ---------- DEPARTAMENTO PESSOAL — RH & FOLHA ---------- */
    { key: 'admissao', name: 'Camila', role: 'Admissão de funcionário', emoji: '📝', cat: 'sugerido', dept: 'pessoal', sistema: 'lunaro',
      desc: 'Conduz a admissão completa: documentos, ASO, eSocial S-2200 e contrato de trabalho.',
      why: 'Admissão com prazo errado no eSocial já nasce com multa.',
      entrega: 'Checklist completo (documentos + ASO + eSocial + contrato) + minuta de contrato + cronograma D-7/D-1/D-0.',
      naoUse: 'Não cobre holerite (Larissa) nem a folha em si (Eduardo).' },
    { key: 'folha-pagamento-mensal', name: 'Eduardo', role: 'Folha de pagamento mensal', emoji: '💼', cat: 'sugerido', dept: 'pessoal', sistema: 'lunaro',
      desc: 'Fecha a folha CLT do mês: base, adicionais, INSS, IRRF, FGTS e dissídio da CCT vigente.',
      why: 'É o coração do Departamento Pessoal — todo mês, sem exceção.',
      entrega: 'Holerite por funcionário + tabela consolidada do mês + cálculo passo a passo + checklist de 8 itens.' },
    { key: 'holerite', name: 'Larissa', role: 'Emissão e conferência de holerite', emoji: '🧾', cat: 'sugerido', dept: 'pessoal', sistema: 'lunaro',
      desc: 'Emite e confere o holerite de cada funcionário, rubrica por rubrica.',
      why: 'É o documento que o funcionário do cliente realmente lê — tem que estar certo.',
      entrega: 'Holerite pronto para impressão + cálculo passo a passo + tabela de INSS/IRRF aplicada + alerta para casos especiais (gestante, teto do INSS, dependentes).',
      naoUse: 'Não calcula rescisão (Priscila) nem conduz admissão (Camila).' },
    { key: 'ferias-13-salario', name: 'Gustavo', role: 'Férias e 13º salário', emoji: '🏖️', cat: 'sugerido', dept: 'pessoal', sistema: 'lunaro',
      desc: 'Calcula férias (com ou sem abono) e as duas parcelas do 13º salário.',
      why: 'Tem regra própria de prazo e de DARF separado — fácil de esquecer no meio da folha.',
      entrega: 'Cálculo passo a passo + holerite específico de férias ou de 13º + DARF separado quando o 13º exige.' },
    { key: 'rescisao-clt-calculo', name: 'Priscila', role: 'Cálculo de rescisão (TRCT)', emoji: '📉', cat: 'sugerido', dept: 'pessoal', sistema: 'lunaro',
      desc: 'Calcula o TRCT por motivo de saída, com aviso prévio, FGTS e multa quando cabe.',
      why: 'Rescisão errada vira reclamação trabalhista — para o cliente, não para a GFI, mas o nome na conta é nosso.',
      entrega: 'TRCT detalhado + cálculo passo a passo + guia do FGTS (GRRF).' },
    { key: 'calculo-irrf-folha', name: 'André', role: 'IRRF na folha e no pró-labore', emoji: '💰', cat: 'sugerido', dept: 'pessoal', sistema: 'lunaro',
      desc: 'Calcula o IRRF da folha, do pró-labore e de pagamentos a autônomos.',
      why: 'Tabela muda todo ano — alguém tem que acompanhar de perto.',
      entrega: 'Cálculo passo a passo + guia correta por tipo de pagamento + análise de não incidência quando for o caso.' },
    { key: 'esocial', name: 'Vanessa', role: 'eSocial — eventos e prazos', emoji: '🗓️', cat: 'sugerido', dept: 'pessoal', sistema: 'lunaro',
      desc: 'Cuida do calendário geral de eventos do eSocial e dos totalizadores S-5000.',
      why: 'Com várias empresas, o calendário de eventos fica grande rápido demais pra guardar de cabeça.',
      entrega: 'Cronograma de eventos do mês + lista de pendentes + diagnóstico de rejeição + alerta para os totalizadores.',
      naoUse: 'Não faz a folha em si (Eduardo) nem a admissão específica (Camila).' },
    { key: 'inss-fgts', name: 'Rafael', role: 'INSS patronal & FGTS', emoji: '🏦', cat: 'sugerido', dept: 'pessoal', sistema: 'lunaro',
      desc: 'Apura INSS patronal (CPP, RAT, Terceiros) e o FGTS Digital de cada competência.',
      why: 'RAT e Terceiros errados passam direto — vale a pena ter alguém só nisso.',
      entrega: 'Cálculo passo a passo + guia de INSS gerada + guia de FGTS gerada + verificação de desoneração quando aplicável.',
      naoUse: 'Não cobre o INSS/IRRF do próprio funcionário (Larissa).' },
    { key: 'efd-reinf', name: 'Aline', role: 'EFD-Reinf', emoji: '📋', cat: 'sugerido', dept: 'pessoal', sistema: 'lunaro',
      desc: 'Transmite os eventos do Reinf (retenções, totalizadores) e cruza com a DCTFWeb.',
      why: 'Fecha o elo entre a folha e o que é confessado na DCTFWeb.',
      entrega: 'Sequência de eventos a transmitir + fechamento (R-2099/R-4099) + cruzamento com a DCTFWeb + recibo.' },
    { key: 'dctfweb', name: 'Marcelo', role: 'DCTFWeb mensal', emoji: '📊', cat: 'sugerido', dept: 'pessoal', sistema: 'lunaro',
      desc: 'Confessa os débitos federais do mês na DCTFWeb e vincula os DARFs pagos.',
      why: 'É onde eSocial, Reinf e a folha se encontram — qualquer divergência aparece aqui.',
      entrega: 'Tabela de débitos esperados × confessados + plano de retificação quando necessário + guias por código + recibo.' },

    /* ---------- SOCIETÁRIO & JURÍDICO ---------- */
    { key: 'abertura-empresa-cnpj', name: 'Otávio', role: 'Abertura de empresa (REDESIM)', emoji: '🏢', cat: 'sugerido', dept: 'societario', sistema: 'lunaro',
      desc: 'Conduz a abertura de empresa via REDESIM: viabilidade, DBE, contrato social e opção tributária.',
      why: 'É quem traz cliente novo para dentro da casa — literalmente, o primeiro passo.',
      entrega: 'Checklist completo + cronograma de 5 a 15 dias + minuta de contrato social + plano de contas já implantado.' },
    { key: 'alteracao-contratual', name: 'Beatriz', role: 'Alterações contratuais', emoji: '📄', cat: 'sugerido', dept: 'societario', sistema: 'lunaro',
      desc: 'Prepara entrada e saída de sócio, mudança de capital, de endereço ou de atividade.',
      why: 'Empresa viva muda o tempo todo — é quem mantém o contrato social atualizado.',
      entrega: 'Cláusulas de alteração + DBE + guia de ganho de capital se houver cessão onerosa + comunicação a bancos e fornecedores.' },
    { key: 'encerramento-empresa-baixa', name: 'Henrique', role: 'Baixa e encerramento de empresa', emoji: '🗃️', cat: 'sugerido', dept: 'societario', sistema: 'lunaro',
      desc: 'Conduz a baixa de empresa (regular ou com débito) e o distrato com liquidante.',
      why: 'Empresa mal baixada deixa pendência que volta pro sócio, anos depois.',
      entrega: 'Distrato + cronograma + declarações fracionadas + plano de comunicação aos credores.' },
    { key: 'due-diligence-contabil', name: 'Simone', role: 'Due diligence contábil-fiscal', emoji: '🔎', cat: 'sugerido', dept: 'societario', sistema: 'lunaro',
      desc: 'Faz due diligence pré-M&A: passivos ocultos, contingências e ajuste de EBITDA.',
      why: 'Entra quando um cliente da casa vai vender, comprar ou receber aporte.',
      entrega: 'Relatório final com achados por gravidade (alta/média/baixa) + EBITDA ajustado + cláusulas de garantia sugeridas.',
      naoUse: 'Só entra em M&A, aporte ou sucessão — não é trabalho de rotina mensal, por isso ainda não tem sistema próprio plugado.' },
    { key: 'resposta-fiscalizacao-intimacao', name: 'Leandro', role: 'Resposta a fiscalização', emoji: '⚖️', cat: 'sugerido', dept: 'societario', sistema: 'lunaro',
      desc: 'Responde TIF, auto de infração e despacho decisório, com os prazos certos de cada um.',
      why: 'Prazo perdido numa intimação vira autuação definitiva.',
      entrega: 'Minuta de resposta fundamentada + cronograma + protocolo via e-CAC.' },
    { key: 'malha-fina-pf-diagnostico', name: 'Tatiane', role: 'Malha fina — pessoa física', emoji: '🕵️', cat: 'sugerido', dept: 'societario', sistema: 'lunaro',
      desc: 'Decifra o extrato de pendência do IRPF e decide entre retificar ou apresentar defesa.',
      why: 'Cliente em malha fina quer resposta rápida — e dentro do prazo de 30 dias.',
      entrega: 'Extrato decifrado + decisão entre retificar ou defender + minuta pronta + guia com Selic.',
      naoUse: 'É para pessoa física — malha de empresa é com Ricardo. Ainda sem sistema real plugado.' },
    { key: 'malha-fina-pj-diagnostico', name: 'Ricardo', role: 'Malha fina — pessoa jurídica', emoji: '🕵️‍♂️', cat: 'sugerido', dept: 'societario', sistema: 'lunaro',
      desc: 'Decifra intimações da malha PJ, cruzando SPEDs com a DCTFWeb para achar a causa.',
      why: 'A mesma divergência, se não tratada, costuma voltar todo ano.',
      entrega: 'Documento decifrado + plano de ação (retificar, defender ou parcelar) + minuta de resposta + cronograma.',
      naoUse: 'É para empresa — malha de pessoa física é com Tatiane.' },
    { key: 'revisao-fiscal-cruzamento-sped', name: 'Débora', role: 'Cruzamento de SPEDs', emoji: '🧩', cat: 'sugerido', dept: 'societario', sistema: 'lunaro',
      desc: 'Cruza ECD, ECF, EFDs, eSocial e Reinf procurando divergência antes que a Receita ache.',
      why: 'Auditoria interna trimestral evita susto na hora de transmitir a ECF.',
      entrega: 'Espelho de divergências por valor e criticidade + plano de ajuste com a ordem certa de retificação.' },
    { key: 'backup-escritorio', name: 'Vinícius', role: 'Backup e segurança dos dados', emoji: '🛡️', cat: 'sugerido', dept: 'societario', sistema: 'lunaro',
      desc: 'Cuida da política de backup (regra 3-2-1), retenção e teste mensal de restore.',
      why: 'Livro contábil e XML de cliente não podem depender de um disco só.',
      entrega: 'Política de backup escrita + arquitetura 3-2-1 + cronograma de execução + teste de restore mensal + plano de resposta a incidente.',
      naoUse: 'É política interna do escritório — ainda sem sistema próprio plugado.' },

    /* ---------- CONTÁBIL & FECHAMENTO ---------- */
    { key: 'fechamento-mensal', name: 'Cristina', role: 'Fechamento contábil mensal', emoji: '📆', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Conduz o roteiro completo de fechamento: provisões, depreciação, conciliações e relatórios.',
      why: 'É quem amarra o trabalho de todo o resto do contábil no fim do mês.',
      entrega: 'Checklist mestre + balancete + DRE + DFC + pacote analítico para o cliente.' },
    { key: 'balancete-analise', name: 'Paulo', role: 'Análise de balancete', emoji: '📈', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Lê o balancete do mês, confere integridade e aponta variação fora do padrão.',
      why: 'Último olhar antes do balancete sair para o cliente.',
      entrega: 'Pacote analítico estruturado + alertas de inconsistência + recomendações.' },
    { key: 'conciliacao-bancaria', name: 'Mariana', role: 'Conciliação bancária', emoji: '🏦', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Concilia extrato bancário com o razão, item a item, até fechar com tolerância zero.',
      why: 'Sem isso, o balancete do mês não tem chão.',
      entrega: 'Espelho de conciliação com saldo batido + lista de pendências + lançamentos a fazer.' },
    { key: 'conciliacao-cartoes-credenciadora', name: 'Gabriel', role: 'Conciliação de cartões', emoji: '💳', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Concilia vendas por cartão com os repasses da credenciadora, separando taxa de antecipação.',
      why: 'Comércio e e-commerce vivem disso — e a taxa some fácil se ninguém olhar.',
      entrega: 'Tabela de vendas × repasses por modalidade + lançamentos com a taxa como despesa financeira separada.' },
    { key: 'conciliacao-clientes', name: 'Luciana', role: 'Conciliação — contas a receber', emoji: '👥', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Concilia o razão de clientes, monta o aging e calcula a PCLD por perda esperada.',
      why: 'Mostra pra onde foi o dinheiro que ainda não entrou.',
      entrega: 'Tabela de aging completa + cálculo da PCLD por estágio + ajuste a lançar.' },
    { key: 'conciliacao-fornecedores', name: 'Fábio', role: 'Conciliação — contas a pagar', emoji: '📦', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Concilia o razão de fornecedores, pega NF em duplicidade e separa adiantamento e retenção.',
      why: 'O espelho do contas a receber — e igualmente fácil de deixar acumular erro.',
      entrega: 'Planilha por fornecedor com o saldo batido contra o razão + circularização dos principais.' },
    { key: 'ativo-imobilizado-depreciacao', name: 'Adriana', role: 'Ativo imobilizado & depreciação', emoji: '🏗️', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Cadastra o bem, calcula depreciação mensal e revisa vida útil e valor residual.',
      why: 'Depreciação errada distorce o resultado todo mês, não só uma vez.',
      entrega: 'Cadastro do bem + cálculo de depreciação mensal + lançamentos + alerta de impairment quando for o caso.' },
    { key: 'plano-contas-cpc', name: 'Caio', role: 'Plano de contas (CPC)', emoji: '🗂️', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Estrutura o plano de contas com mapeamento referencial fiscal e aderência aos CPCs.',
      why: 'Cliente novo ou migração de ERP sempre passa por aqui primeiro.',
      entrega: 'Plano de contas completo + matriz referencial fiscal + lista de provisões mensais a configurar.' },
    { key: 'lancamentos-contabeis-padrao', name: 'Silvana', role: 'Lançamentos contábeis padrão', emoji: '✍️', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Mantém o catálogo de lançamentos D/C padrão — venda, compra, folha, tributos, empréstimo.',
      why: 'Referência rápida para não reinventar o lançamento todo mês.',
      entrega: 'Lançamentos padronizados com a história explicativa + alerta dos erros mais comuns.' },
    { key: 'ecf-ecd', name: 'Igor', role: 'ECD & ECF (SPED contábil)', emoji: '📘', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Monta e valida ECD e ECF — livro digital e apuração de IRPJ/CSLL com LALUR digital.',
      why: 'As duas declarações anuais que travam o ano fiscal de qualquer empresa fora do Simples.',
      entrega: 'Estrutura da ECD e da ECF com os blocos preenchidos + plano de contas mapeado + cronograma anual + alerta de prazo.' },
    { key: 'dre-gerencial', name: 'Roberta', role: 'DRE gerencial', emoji: '📊', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Monta a DRE gerencial: margem de contribuição, ponto de equilíbrio e comparativo com o orçado.',
      why: 'É a DRE que o empresário realmente usa pra decidir preço e corte de custo.',
      entrega: 'DRE gerencial estruturada + cálculo do ponto de equilíbrio + recomendações.' },
    { key: 'cadastro-nf', name: 'Daniel', role: 'Cadastro e classificação de NFs', emoji: '🧾', cat: 'sugerido', dept: 'contabil', sistema: 'lunaro',
      desc: 'Classifica cada NF recebida — CFOP, CST, NCM e retenção — antes de virar lançamento.',
      why: 'Toda apuração começa com a nota bem classificada. Errando aqui, erra tudo depois.',
      entrega: 'Planilha de classificação por nota + lista das que têm problema + plano de correção.',
      naoUse: 'Não faz o SPED Fiscal em si (Diego).' },

    /* ---------- PLANEJAMENTO TRIBUTÁRIO & CONSULTORIA ---------- */
    { key: 'analise-tributaria-regime', name: 'Alexandre', role: 'Simples x Presumido x Real', emoji: '⚖️', cat: 'sugerido', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Compara os três regimes com projeção de 12 meses e sensibilidade de margem.',
      why: 'Decisão de regime mal feita custa caro o ano inteiro.',
      entrega: 'Comparativo com 3 cenários + sensibilidade de ±20% + recomendação assinada pelo contador.' },
    { key: 'recuperacao-creditos-pis-cofins', name: 'Natália', role: 'Recuperação de créditos PIS/COFINS', emoji: '💡', cat: 'sugerido', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Revisa os últimos 5 anos em busca de PIS/COFINS pago a maior — Tema 69 e Tema 779.',
      why: 'Dinheiro do cliente que já foi pago e pode voltar, com Selic.',
      entrega: 'Memória de cálculo mês a mês com Selic + arquivo retificador + pedido de restituição/compensação.' },
    { key: 'reforma-tributaria-cbs-ibs', name: 'Guilherme', role: 'Reforma Tributária — CBS/IBS', emoji: '🚀', cat: 'sugerido', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Simula o impacto da CBS/IBS por ano de transição e aponta regime diferenciado aplicável.',
      why: 'A mudança tributária mais importante da década — cliente que não se planeja agora sente depois.',
      entrega: 'Simulação paralela (regime atual × CBS/IBS) por ano de transição + matriz de impacto + plano de adequação 2026-2033.' },
    { key: 'parcelamento-receita-federal', name: 'Viviane', role: 'Parcelamentos federais', emoji: '🧾', cat: 'sugerido', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Simula parcelamento ordinário, transação tributária e RJ para débito federal sem caixa pra pagar à vista.',
      why: 'Transação da PGFN pode dar desconto de até 65% — vale sempre simular antes de aderir ao primeiro que aparece.',
      entrega: 'Simulação de cenários (à vista × ordinário × transação) + adesão + guias mensais.',
      naoUse: 'Ainda sem sistema real plugado — entra sob demanda quando o cliente tem débito federal em aberto.' },
    { key: 'dimob', name: 'Márcio', role: 'DIMOB — imobiliárias', emoji: '🏠', cat: 'sugerido', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Monta a DIMOB anual de imobiliárias, construtoras e administradoras de bens.',
      why: 'Só entra em cena pro nicho imobiliário, mas aí é obrigatória todo ano.',
      entrega: 'Tabela de operações por tipo + arquivo pronto para transmissão + recibo.',
      naoUse: 'Só serve para o nicho imobiliário.' },
    { key: 'dmed', name: 'Isabela', role: 'DMED — saúde', emoji: '🩺', cat: 'sugerido', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Monta a DMED de clínicas, médicos PJ e operadoras — o espelho da dedução de saúde do IRPF.',
      why: 'Divergência na DMED é malha fina garantida do paciente do cliente.',
      entrega: 'Arquivo pronto para transmissão + recibo + alerta sobre o CPF obrigatório nos recibos.',
      naoUse: 'Só serve para clínicas, médicos PJ e operadoras de saúde.' },
    { key: 'irpf-declaracao-completa', name: 'Rogério', role: 'IRPF — declaração completa', emoji: '📑', cat: 'sugerido', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Declara o IRPF anual de sócios e clientes PF, simulando simplificada x completa.',
      why: 'Sócio de cliente PJ quase sempre também precisa da GFI na pessoa física.',
      entrega: 'Declaração simulada (simplificada × completa) + guias (cota única ou parceladas) + lista de bens.',
      naoUse: 'Ainda sem sistema real plugado — hoje roda sob demanda, fora do PGD.' },
    { key: 'valuation-pme', name: 'Letícia', role: 'Valuation de PME', emoji: '💹', cat: 'sugerido', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Faz valuation de PME por DCF e múltiplos comparáveis, com faixa mínimo-médio-máximo.',
      why: 'Entra quando o cliente vai vender a empresa ou receber investidor.',
      entrega: 'Faixa de valor (mínimo-médio-máximo) + planilha de fluxo de caixa descontado + análise de sensibilidade.',
      naoUse: 'Só entra quando o cliente vai vender a empresa ou captar investidor.' },

    /* ---------- RELACIONAMENTO, COBRANÇA & FINANCEIRO ---------- */
    { key: 'cobranca-honorarios', name: 'Sabrina', role: 'Cobrança de honorários', emoji: '💵', cat: 'sugerido', dept: 'relacionamento', sistema: 'lunaro',
      desc: 'Toca a régua de cobrança de honorários atrasados, do lembrete amigável até a execução.',
      why: 'Honorário em dia é o que mantém a casa funcionando.',
      entrega: 'Régua de cobrança em 5 etapas + modelos prontos de cada etapa + estratégia de protesto se chegar nisso.',
      naoUse: 'Ainda sem sistema real plugado — hoje roda sob demanda, fora do PGD.' },
    { key: 'fluxo-caixa-projetado', name: 'Luan', role: 'Fluxo de caixa projetado', emoji: '📉', cat: 'sugerido', dept: 'relacionamento', sistema: 'lunaro',
      desc: 'Projeta o fluxo de caixa do cliente em 3 cenários, pelo regime de caixa.',
      why: 'Mostra ao cliente se dá pra investir ou se é hora de segurar o pé.',
      entrega: 'Planilha semanal/mensal com 3 cenários + identificação de déficit ou sobra de caixa.' },
    { key: 'documentos-pendentes', name: 'Monica', role: 'Controle de documentos pendentes', emoji: '📬', cat: 'sugerido', dept: 'relacionamento', sistema: 'lunaro',
      desc: 'Lista o que falta o cliente enviar para fechar o mês, por prazo de urgência.',
      why: 'Fechamento atrasado quase sempre começa em documento que não chegou.',
      entrega: 'Lista de pendências por cliente + régua de cobrança automática + cronograma reverso a partir do prazo legal.' },
    { key: 'follow-up-cliente', name: 'Vitor', role: 'Follow-up com o cliente', emoji: '🔁', cat: 'sugerido', dept: 'relacionamento', sistema: 'lunaro',
      desc: 'Mantém a comunicação pós-fechamento: DARFs pagos, balancete pronto, mudança de legislação.',
      why: 'Cliente bem informado reclama menos e renova sempre.',
      entrega: 'Régua de comunicação por tipo de cliente + modelos prontos de e-mail/mensagem.',
      naoUse: 'Não faz onboarding de cliente novo (Elaine) nem cobrança de honorário (Sabrina).' },
    { key: 'onboarding-cliente', name: 'Elaine', role: 'Onboarding de cliente novo', emoji: '🤝', cat: 'sugerido', dept: 'relacionamento', sistema: 'lunaro',
      desc: 'Formaliza a entrada de cliente novo: contrato, procuração e-CAC, LGPD e cadastro no sistema.',
      why: 'Primeira impressão da GFI com quem acabou de assinar.',
      entrega: 'Pacote completo (contrato + procuração + termo LGPD) + checklist da primeira semana e do primeiro mês.' },
    { key: 'triagem-whatsapp', name: 'Jonas', role: 'Triagem do WhatsApp', emoji: '💬', cat: 'sugerido', dept: 'relacionamento', sistema: 'lunaro',
      desc: 'Classifica as mensagens do WhatsApp da casa por urgência e encaminha para o responsável certo.',
      why: 'Evita que um pedido urgente se perca no meio da rotina.',
      entrega: 'Tabela de triagem (mensagem → área → urgência → responsável) + modelos de resposta padrão.',
      naoUse: 'Ainda sem sistema real plugado — hoje é um fluxo manual.' },
    { key: 'relatorio-mensal', name: 'Tânia', role: 'Relatório mensal ao cliente', emoji: '📰', cat: 'sugerido', dept: 'relacionamento', sistema: 'lunaro',
      desc: 'Monta o relatório executivo de uma página que vai para o gestor do cliente todo mês.',
      why: 'É a peça de comunicação que o empresário de fato lê.',
      entrega: 'Relatório de uma página com os KPIs principais + alertas + próximos passos + comentário do contador.' },
    { key: 'lembrete-prazo', name: 'Wesley', role: 'Calendário de prazos fiscais', emoji: '⏰', cat: 'sugerido', dept: 'relacionamento', sistema: 'lunaro',
      desc: 'Mantém o calendário fiscal de cada cliente, com régua de lembrete D-7/D-3/D-1/D-0.',
      why: 'Prazo perdido é o jeito mais bobo de gerar multa.',
      entrega: 'Calendário fiscal completo + arquivo de agenda importável + régua de lembrete D-7/D-3/D-1/D-0.' },

    /* ---------- VAGAS ABERTAS ---------- */
    { key: 'auditoria-xml-fiscal', name: 'Bianca', role: 'Auditoria de XML — NCM, ST e monofásico', emoji: '🔬', cat: 'vaga', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Confere item a item os XML de venda e compra: NCM, CFOP, CST/CSOSN, substituição tributária e monofásico.',
      why: 'É onde aparece imposto pago a mais ou a menos antes de gerar a guia.',
      entrega: 'Lista de itens com classificação suspeita + efeito estimado no imposto + correção sugerida no cadastro.' },
    { key: 'certidoes-regularidade', name: 'Heitor', role: 'Certidões e regularidade (CND, e-CAC, DTE)', emoji: '🛂', cat: 'vaga', dept: 'fiscal', sistema: 'lunaro',
      desc: 'Acompanha certidões, caixa postal eletrônica, pendências no e-CAC e validade de certificados e procurações.',
      why: 'Pendência vista cedo se resolve sem multa e sem travar contrato ou crédito do cliente.',
      entrega: 'Mapa de regularidade por empresa + pendências com prazo + ordem de providências.' },
    { key: 'diagnostico-empresa', name: 'Helena', role: 'Diagnóstico geral da empresa', emoji: '🧭', cat: 'vaga', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Cruza fiscal, contábil, folha e caixa para mostrar a saúde da empresa como um todo.',
      why: 'É o olhar de gestão: junta o que cada setor vê separado.',
      entrega: 'Diagnóstico de uma página com riscos, oportunidades e plano de ação em 90 dias.' },
    { key: 'precificacao-margem', name: 'Murilo', role: 'Precificação e margem', emoji: '🏷️', cat: 'vaga', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Forma o preço de venda considerando custo, imposto do regime, despesa e margem desejada.',
      why: 'Preço sem o imposto certo corrói o lucro sem o dono perceber.',
      entrega: 'Planilha de preço por produto ou serviço + margem de contribuição + ponto de equilíbrio.' },
    { key: 'orcamento-indicadores', name: 'Lorena', role: 'Orçamento e indicadores de gestão', emoji: '🎯', cat: 'vaga', dept: 'planejamento', sistema: 'lunaro',
      desc: 'Monta o orçamento anual, acompanha o realizado e os indicadores do negócio.',
      why: 'Sem meta e comparação, o relatório mensal vira só histórico.',
      entrega: 'Orçamento de 12 meses + realizado x previsto + indicadores com explicação dos desvios.' },

  ];

  /* ===========================================================
     ESTADO
     =========================================================== */
  let team = [];

  function defaults() {
    const base = BOSSES.map(b => Object.assign({}, b, { look: Object.assign({}, b.look) }));
    // o HQ nasce com o time inteiro em serviço
    for (const c of CATALOG) if (c.key !== 'exemplo' && c.cat !== 'vaga') base.push(fromCatalog(c));
    return base;
  }

  function fromCatalog(c) {
    return {
      id: 'ag-' + c.key,
      key: c.key,
      name: c.name,
      role: c.role,
      emoji: c.emoji,
      system: c.system || null,
      sistema: c.sistema || null,
      path: c.path || null,
      brief: c.desc,
      dept: c.dept || 'fiscal',
      slotId: null,
      status: 'trabalhando',
      boss: false,
      locked: false,
      // ficha estendida (nem todo agente tem — os da ala Software House têm;
      // os demais seguem só com nome/função/descrição, como sempre)
      level: c.level || null,
      entrega: c.entrega || null,
      naoUse: c.naoUse || null,
      skills: c.skills || null,
      stats: c.stats || null,
      missions: c.missions || null,
      // skill completa escrita/colada pelo próprio usuário — fica por cima
      // da ficha curada (desc/entrega/naoUse), que já vem pronta do catálogo
      skillFull: c.skillFull || '',
      look: AVATAR.makeLook(c.key, Object.assign(deptHints(c.dept || 'fiscal', c.key), c.look))
    };
  }

  /* ===========================================================
     PERSISTÊNCIA

     O disco manda. A equipe já morava só no localStorage do navegador
     e um dia voltou inteira ao padrão: nome que você deu, contratação,
     estação, horário — tudo perdido de uma vez, sem aviso. O navegador
     limpa storage quando quer. Agora o arquivo é data/equipe.json, no
     servidor, e o localStorage é só um espelho para quando ele estiver
     fora do ar.
     =========================================================== */
  const doLocal = () => {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || 'null');
      return d && Array.isArray(d.team) && d.team.length ? d.team : null;
    } catch (e) { return null; }
  };

  async function load() {
    let vindoDoDisco = null;
    try {
      const d = await (await fetch('/api/equipe')).json();
      if (d && Array.isArray(d.team) && d.team.length) vindoDoDisco = d.team;
    } catch (e) { /* servidor fora: vale o que o navegador tiver */ }

    team = vindoDoDisco || doLocal() || defaults();
    recompor();               // equipe salva antes pode não ter os campos novos
    const novos = chegaramDepois();   // ala nova no catálogo que a equipe salva ainda não tem
    if (!vindoDoDisco || novos) save();   // primeira vez, migração ou gente nova: carimba no disco
  }

  /** agentes 'sugerido' que entraram no catálogo depois da equipe já salva
      (ex.: uma ala nova) — nascem contratados, igual no dia 1 */
  function chegaramDepois() {
    let entrou = false;
    for (const c of CATALOG) {
      if (c.cat === 'sugerido' && !team.some(a => a.key === c.key)) {
        team.push(fromCatalog(c));
        entrou = true;
      }
    }
    return entrou;
  }

  /** reencaixa campos que chegaram depois de a equipe já ter sido salva,
      como o id do sistema que o agente opera */
  function recompor() {
    for (const a of team) {
      const c = CATALOG.find(c => c.key === a.key);
      if (c) {
        if (!a.sistema && c.sistema) a.sistema = c.sistema;
        if (c.path && a.path !== c.path) a.path = c.path;
        if (c.dept && a.dept !== c.dept && !a.boss) a.dept = c.dept;
        // ficha estendida (nível, entrega, skills, stats, missões): equipe
        // salva antes dessa ala existir ainda não tem esses campos — e
        // equipe salva antes desta ficha ganhar conteúdo tem o campo em
        // branco (null), não ausente, por isso o == null (cobre os dois)
        if (a.entrega == null) a.entrega = c.entrega || null;
        if (a.naoUse  == null) a.naoUse  = c.naoUse  || null;
        if (a.skills  === undefined) a.skills  = c.skills  || null;
        if (a.stats   === undefined) a.stats   = c.stats   || null;
        if (a.level   === undefined) a.level   = c.level   || null;
        if (a.missions === undefined) a.missions = c.missions || null;
        if (a.skillFull === undefined) a.skillFull = '';
      }
      const b = BOSSES.find(b => b.id === a.id);
      if (b && !a.sistema && b.sistema) a.sistema = b.sistema;
      // sem look o boneco não é desenhado: fica um funcionário invisível na
      // mesa. Reconstrói a partir da key, que é determinística — o mesmo
      // agente volta com a mesma cara de sempre.
      if (!a.look || !a.look.skin) {
        const base = (c && c.look) || (b && b.look) || {};
        a.look = AVATAR.makeLook(a.key || a.id, Object.assign(deptHints(a.dept || 'fiscal', a.key || a.id), base));
      }
    }
  }

  let gravando = null;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ team, v: 1 })); }
    catch (e) { /* storage bloqueado: o disco ainda pega */ }
    // junta as chamadas seguidas num POST só — arrastar um agente dispara
    // save() várias vezes por segundo
    clearTimeout(gravando);
    gravando = setTimeout(() => {
      fetch('/api/equipe', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ team, v: 1 })
      }).catch(() => { /* offline: fica o espelho do navegador */ });
    }, 300);
  }

  function reset() { team = defaults(); save(); }

  /* ---------- operações ---------- */
  function hire(key) {
    const c = CATALOG.find(c => c.key === key);
    if (!c || team.some(a => a.key === key)) return null;
    const a = fromCatalog(c);
    team.push(a); save();
    return a;
  }

  function hireCustom(data) {
    const key = 'custom-' + Date.now().toString(36);
    const a = {
      id: 'ag-' + key, key,
      name: data.name || 'Novo agente',
      role: data.role || 'Função a definir',
      emoji: data.emoji || '🤖',
      system: data.system || null, path: data.path || null,
      sistema: data.sistema || null, reuniao: data.reuniao !== false,
      brief: data.brief || '',
      entrega: null, naoUse: null, skills: null, stats: null, missions: null, level: null,
      skillFull: data.skillFull || '',
      dept: data.dept || 'fiscal', slotId: null, status: 'trabalhando',
      boss: false, locked: false, custom: true,
      look: AVATAR.makeLook(key, Object.assign(deptHints(data.dept || 'fiscal', key), data.look || {}))
    };
    team.push(a); save();
    return a;
  }

  function fire(id) {
    const i = team.findIndex(a => a.id === id);
    if (i < 0 || team[i].locked) return false;
    team.splice(i, 1); save();
    return true;
  }

  const get = (id) => team.find(a => a.id === id);
  const all = () => team;
  const isHired = (key) => team.some(a => a.key === key);
  const count = (st) => team.filter(a => a.status === st).length;

  return { BOSSES, CATALOG, load, save, reset, hire, hireCustom, fire,
           get, all, isHired, count, fromCatalog, deptHints };
})();
