/* ===========================================================
   roster.js — quem trabalha aqui.
   BOSSES  : você (sempre em serviço, na Diretoria)
   CATALOG : o time real da GFI, um por setor (fiscal, pessoal,
             societário, contábil, planejamento, relacionamento)
   =========================================================== */
const ROSTER = (() => {

  const KEY = 'escritorio-agentes-v1';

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
    { key: 'apuracao-simples-nacional', name: 'Marcos', role: 'Apuração do Simples Nacional', emoji: '🧮', cat: 'sugerido', dept: 'fiscal',
      desc: 'Apura o DAS mensal: segrega receitas, calcula alíquota efetiva por anexo e confere o PGDAS-D.',
      why: 'É a apuração mais frequente da casa — todo mês, para cada cliente do Simples.' },
    { key: 'apuracao-mei', name: 'Patrícia', role: 'MEI — DAS e DASN-SIMEI', emoji: '🧾', cat: 'sugerido', dept: 'fiscal',
      desc: 'Cuida do DAS-MEI, da DASN-SIMEI anual e do controle do limite de R$ 81.000.',
      why: 'Avisa antes do MEI estourar o limite e precisar migrar para ME.' },
    { key: 'icms-iss', name: 'Thiago', role: 'ICMS & ISS', emoji: '🏛️', cat: 'sugerido', dept: 'fiscal',
      desc: 'Calcula ICMS (inclusive ST e DIFAL) e ISS, enquadrando o serviço na lista da LC 116.',
      why: 'Dois dos tributos mais sensíveis a erro de alíquota e de município competente.' },
    { key: 'pis-cofins', name: 'Carla', role: 'PIS/COFINS', emoji: '📊', cat: 'sugerido', dept: 'fiscal',
      desc: 'Apura PIS/COFINS no regime cumulativo e não-cumulativo, com exclusão do ICMS da base (Tema 69 STF).',
      why: 'Crédito de insumo mal aproveitado é dinheiro do cliente ficando na mesa.' },
    { key: 'calculo-ipi', name: 'Rodrigo', role: 'Apuração de IPI', emoji: '🏭', cat: 'sugerido', dept: 'fiscal',
      desc: 'Apura IPI para indústria e equiparados, com suspensão, drawback e crédito presumido de exportação.',
      why: 'Só entra em cena quando tem indústria no grupo de clientes, mas aí é obrigatório todo mês.' },
    { key: 'irpj-csll', name: 'Fernanda', role: 'IRPJ & CSLL', emoji: '📑', cat: 'sugerido', dept: 'fiscal',
      desc: 'Apura IRPJ e CSLL em Presumido, Real ou Arbitrado, com adicional e balancete de redução.',
      why: 'Junto com ISS/ICMS, fecha o pacote de tributos sobre o lucro de cada cliente.' },
    { key: 'sped-fiscal', name: 'Diego', role: 'SPED Fiscal (EFD ICMS/IPI)', emoji: '🗂️', cat: 'sugerido', dept: 'fiscal',
      desc: 'Monta e valida o arquivo SPED Fiscal mensal, registro por registro, antes do envio.',
      why: 'Erro no SPED vira intimação meses depois — melhor pegar no validador.' },
    { key: 'efd-contribuicoes', name: 'Juliana', role: 'EFD-Contribuições', emoji: '📂', cat: 'sugerido', dept: 'fiscal',
      desc: 'Escritura o PIS/COFINS por CST no EFD-Contribuições e cruza com a DCTFWeb.',
      why: 'É a prova documental da apuração de PIS/COFINS — tem que bater com o que foi pago.' },
    { key: 'conferencia-guia', name: 'Felipe', role: 'Conferência cruzada de guias', emoji: '✅', cat: 'sugerido', dept: 'fiscal',
      desc: 'Confere toda guia antes de sair para o cliente: DAS, DARF, GPS, GIA, DAM — cruzando com a apuração.',
      why: 'É o último freio antes do cliente receber uma guia errada.' },
    { key: 'retencoes-tributarias-tomador', name: 'Renata', role: 'Retenções na nota de serviço', emoji: '📌', cat: 'sugerido', dept: 'fiscal',
      desc: 'Calcula IRRF, CSRF, INSS e ISS retidos nas notas de serviço que a casa toma.',
      why: 'Quem paga o prestador é quem responde pela retenção — não dá pra errar.' },

    /* ---------- DEPARTAMENTO PESSOAL — RH & FOLHA ---------- */
    { key: 'admissao', name: 'Camila', role: 'Admissão de funcionário', emoji: '📝', cat: 'sugerido', dept: 'pessoal',
      desc: 'Conduz a admissão completa: documentos, ASO, eSocial S-2200 e contrato de trabalho.',
      why: 'Admissão com prazo errado no eSocial já nasce com multa.' },
    { key: 'folha-pagamento-mensal', name: 'Eduardo', role: 'Folha de pagamento mensal', emoji: '💼', cat: 'sugerido', dept: 'pessoal',
      desc: 'Fecha a folha CLT do mês: base, adicionais, INSS, IRRF, FGTS e dissídio da CCT vigente.',
      why: 'É o coração do Departamento Pessoal — todo mês, sem exceção.' },
    { key: 'holerite', name: 'Larissa', role: 'Emissão e conferência de holerite', emoji: '🧾', cat: 'sugerido', dept: 'pessoal',
      desc: 'Emite e confere o holerite de cada funcionário, rubrica por rubrica.',
      why: 'É o documento que o funcionário do cliente realmente lê — tem que estar certo.' },
    { key: 'ferias-13-salario', name: 'Gustavo', role: 'Férias e 13º salário', emoji: '🏖️', cat: 'sugerido', dept: 'pessoal',
      desc: 'Calcula férias (com ou sem abono) e as duas parcelas do 13º salário.',
      why: 'Tem regra própria de prazo e de DARF separado — fácil de esquecer no meio da folha.' },
    { key: 'rescisao-clt-calculo', name: 'Priscila', role: 'Cálculo de rescisão (TRCT)', emoji: '📉', cat: 'sugerido', dept: 'pessoal',
      desc: 'Calcula o TRCT por motivo de saída, com aviso prévio, FGTS e multa quando cabe.',
      why: 'Rescisão errada vira reclamação trabalhista — para o cliente, não para a GFI, mas o nome na conta é nosso.' },
    { key: 'calculo-irrf-folha', name: 'André', role: 'IRRF na folha e no pró-labore', emoji: '💰', cat: 'sugerido', dept: 'pessoal',
      desc: 'Calcula o IRRF da folha, do pró-labore e de pagamentos a autônomos.',
      why: 'Tabela muda todo ano — alguém tem que acompanhar de perto.' },
    { key: 'esocial', name: 'Vanessa', role: 'eSocial — eventos e prazos', emoji: '🗓️', cat: 'sugerido', dept: 'pessoal',
      desc: 'Cuida do calendário geral de eventos do eSocial e dos totalizadores S-5000.',
      why: 'Com várias empresas, o calendário de eventos fica grande rápido demais pra guardar de cabeça.' },
    { key: 'inss-fgts', name: 'Rafael', role: 'INSS patronal & FGTS', emoji: '🏦', cat: 'sugerido', dept: 'pessoal',
      desc: 'Apura INSS patronal (CPP, RAT, Terceiros) e o FGTS Digital de cada competência.',
      why: 'RAT e Terceiros errados passam direto — vale a pena ter alguém só nisso.' },
    { key: 'efd-reinf', name: 'Aline', role: 'EFD-Reinf', emoji: '📋', cat: 'sugerido', dept: 'pessoal',
      desc: 'Transmite os eventos do Reinf (retenções, totalizadores) e cruza com a DCTFWeb.',
      why: 'Fecha o elo entre a folha e o que é confessado na DCTFWeb.' },
    { key: 'dctfweb', name: 'Marcelo', role: 'DCTFWeb mensal', emoji: '📊', cat: 'sugerido', dept: 'pessoal',
      desc: 'Confessa os débitos federais do mês na DCTFWeb e vincula os DARFs pagos.',
      why: 'É onde eSocial, Reinf e a folha se encontram — qualquer divergência aparece aqui.' },

    /* ---------- SOCIETÁRIO & JURÍDICO ---------- */
    { key: 'abertura-empresa-cnpj', name: 'Otávio', role: 'Abertura de empresa (REDESIM)', emoji: '🏢', cat: 'sugerido', dept: 'societario',
      desc: 'Conduz a abertura de empresa via REDESIM: viabilidade, DBE, contrato social e opção tributária.',
      why: 'É quem traz cliente novo para dentro da casa — literalmente, o primeiro passo.' },
    { key: 'alteracao-contratual', name: 'Beatriz', role: 'Alterações contratuais', emoji: '📄', cat: 'sugerido', dept: 'societario',
      desc: 'Prepara entrada e saída de sócio, mudança de capital, de endereço ou de atividade.',
      why: 'Empresa viva muda o tempo todo — é quem mantém o contrato social atualizado.' },
    { key: 'encerramento-empresa-baixa', name: 'Henrique', role: 'Baixa e encerramento de empresa', emoji: '🗃️', cat: 'sugerido', dept: 'societario',
      desc: 'Conduz a baixa de empresa (regular ou com débito) e o distrato com liquidante.',
      why: 'Empresa mal baixada deixa pendência que volta pro sócio, anos depois.' },
    { key: 'due-diligence-contabil', name: 'Simone', role: 'Due diligence contábil-fiscal', emoji: '🔎', cat: 'sugerido', dept: 'societario',
      desc: 'Faz due diligence pré-M&A: passivos ocultos, contingências e ajuste de EBITDA.',
      why: 'Entra quando um cliente da casa vai vender, comprar ou receber aporte.' },
    { key: 'resposta-fiscalizacao-intimacao', name: 'Leandro', role: 'Resposta a fiscalização', emoji: '⚖️', cat: 'sugerido', dept: 'societario',
      desc: 'Responde TIF, auto de infração e despacho decisório, com os prazos certos de cada um.',
      why: 'Prazo perdido numa intimação vira autuação definitiva.' },
    { key: 'malha-fina-pf-diagnostico', name: 'Tatiane', role: 'Malha fina — pessoa física', emoji: '🕵️', cat: 'sugerido', dept: 'societario',
      desc: 'Decifra o extrato de pendência do IRPF e decide entre retificar ou apresentar defesa.',
      why: 'Cliente em malha fina quer resposta rápida — e dentro do prazo de 30 dias.' },
    { key: 'malha-fina-pj-diagnostico', name: 'Ricardo', role: 'Malha fina — pessoa jurídica', emoji: '🕵️‍♂️', cat: 'sugerido', dept: 'societario',
      desc: 'Decifra intimações da malha PJ, cruzando SPEDs com a DCTFWeb para achar a causa.',
      why: 'A mesma divergência, se não tratada, costuma voltar todo ano.' },
    { key: 'revisao-fiscal-cruzamento-sped', name: 'Débora', role: 'Cruzamento de SPEDs', emoji: '🧩', cat: 'sugerido', dept: 'societario',
      desc: 'Cruza ECD, ECF, EFDs, eSocial e Reinf procurando divergência antes que a Receita ache.',
      why: 'Auditoria interna trimestral evita susto na hora de transmitir a ECF.' },
    { key: 'backup-escritorio', name: 'Vinícius', role: 'Backup e segurança dos dados', emoji: '🛡️', cat: 'sugerido', dept: 'societario',
      desc: 'Cuida da política de backup (regra 3-2-1), retenção e teste mensal de restore.',
      why: 'Livro contábil e XML de cliente não podem depender de um disco só.' },

    /* ---------- CONTÁBIL & FECHAMENTO ---------- */
    { key: 'fechamento-mensal', name: 'Cristina', role: 'Fechamento contábil mensal', emoji: '📆', cat: 'sugerido', dept: 'contabil',
      desc: 'Conduz o roteiro completo de fechamento: provisões, depreciação, conciliações e relatórios.',
      why: 'É quem amarra o trabalho de todo o resto do contábil no fim do mês.' },
    { key: 'balancete-analise', name: 'Paulo', role: 'Análise de balancete', emoji: '📈', cat: 'sugerido', dept: 'contabil',
      desc: 'Lê o balancete do mês, confere integridade e aponta variação fora do padrão.',
      why: 'Último olhar antes do balancete sair para o cliente.' },
    { key: 'conciliacao-bancaria', name: 'Mariana', role: 'Conciliação bancária', emoji: '🏦', cat: 'sugerido', dept: 'contabil',
      desc: 'Concilia extrato bancário com o razão, item a item, até fechar com tolerância zero.',
      why: 'Sem isso, o balancete do mês não tem chão.' },
    { key: 'conciliacao-cartoes-credenciadora', name: 'Gabriel', role: 'Conciliação de cartões', emoji: '💳', cat: 'sugerido', dept: 'contabil',
      desc: 'Concilia vendas por cartão com os repasses da credenciadora, separando taxa de antecipação.',
      why: 'Comércio e e-commerce vivem disso — e a taxa some fácil se ninguém olhar.' },
    { key: 'conciliacao-clientes', name: 'Luciana', role: 'Conciliação — contas a receber', emoji: '👥', cat: 'sugerido', dept: 'contabil',
      desc: 'Concilia o razão de clientes, monta o aging e calcula a PCLD por perda esperada.',
      why: 'Mostra pra onde foi o dinheiro que ainda não entrou.' },
    { key: 'conciliacao-fornecedores', name: 'Fábio', role: 'Conciliação — contas a pagar', emoji: '📦', cat: 'sugerido', dept: 'contabil', sistema: 'gfi-bpo',
      desc: 'Concilia o razão de fornecedores, pega NF em duplicidade e separa adiantamento e retenção.',
      why: 'O espelho do contas a receber — e igualmente fácil de deixar acumular erro.' },
    { key: 'ativo-imobilizado-depreciacao', name: 'Adriana', role: 'Ativo imobilizado & depreciação', emoji: '🏗️', cat: 'sugerido', dept: 'contabil',
      desc: 'Cadastra o bem, calcula depreciação mensal e revisa vida útil e valor residual.',
      why: 'Depreciação errada distorce o resultado todo mês, não só uma vez.' },
    { key: 'plano-contas-cpc', name: 'Caio', role: 'Plano de contas (CPC)', emoji: '🗂️', cat: 'sugerido', dept: 'contabil',
      desc: 'Estrutura o plano de contas com mapeamento referencial fiscal e aderência aos CPCs.',
      why: 'Cliente novo ou migração de ERP sempre passa por aqui primeiro.' },
    { key: 'lancamentos-contabeis-padrao', name: 'Silvana', role: 'Lançamentos contábeis padrão', emoji: '✍️', cat: 'sugerido', dept: 'contabil',
      desc: 'Mantém o catálogo de lançamentos D/C padrão — venda, compra, folha, tributos, empréstimo.',
      why: 'Referência rápida para não reinventar o lançamento todo mês.' },
    { key: 'ecf-ecd', name: 'Igor', role: 'ECD & ECF (SPED contábil)', emoji: '📘', cat: 'sugerido', dept: 'contabil',
      desc: 'Monta e valida ECD e ECF — livro digital e apuração de IRPJ/CSLL com LALUR digital.',
      why: 'As duas declarações anuais que travam o ano fiscal de qualquer empresa fora do Simples.' },
    { key: 'dre-gerencial', name: 'Roberta', role: 'DRE gerencial', emoji: '📊', cat: 'sugerido', dept: 'contabil',
      desc: 'Monta a DRE gerencial: margem de contribuição, ponto de equilíbrio e comparativo com o orçado.',
      why: 'É a DRE que o empresário realmente usa pra decidir preço e corte de custo.' },
    { key: 'cadastro-nf', name: 'Daniel', role: 'Cadastro e classificação de NFs', emoji: '🧾', cat: 'sugerido', dept: 'contabil', sistema: 'gfi-bpo',
      desc: 'Classifica cada NF recebida — CFOP, CST, NCM e retenção — antes de virar lançamento.',
      why: 'Toda apuração começa com a nota bem classificada. Errando aqui, erra tudo depois.' },

    /* ---------- PLANEJAMENTO TRIBUTÁRIO & CONSULTORIA ---------- */
    { key: 'analise-tributaria-regime', name: 'Alexandre', role: 'Simples x Presumido x Real', emoji: '⚖️', cat: 'sugerido', dept: 'planejamento',
      desc: 'Compara os três regimes com projeção de 12 meses e sensibilidade de margem.',
      why: 'Decisão de regime mal feita custa caro o ano inteiro.' },
    { key: 'recuperacao-creditos-pis-cofins', name: 'Natália', role: 'Recuperação de créditos PIS/COFINS', emoji: '💡', cat: 'sugerido', dept: 'planejamento',
      desc: 'Revisa os últimos 5 anos em busca de PIS/COFINS pago a maior — Tema 69 e Tema 779.',
      why: 'Dinheiro do cliente que já foi pago e pode voltar, com Selic.' },
    { key: 'reforma-tributaria-cbs-ibs', name: 'Guilherme', role: 'Reforma Tributária — CBS/IBS', emoji: '🚀', cat: 'sugerido', dept: 'planejamento',
      desc: 'Simula o impacto da CBS/IBS por ano de transição e aponta regime diferenciado aplicável.',
      why: 'A mudança tributária mais importante da década — cliente que não se planeja agora sente depois.' },
    { key: 'parcelamento-receita-federal', name: 'Viviane', role: 'Parcelamentos federais', emoji: '🧾', cat: 'sugerido', dept: 'planejamento',
      desc: 'Simula parcelamento ordinário, transação tributária e RJ para débito federal sem caixa pra pagar à vista.',
      why: 'Transação da PGFN pode dar desconto de até 65% — vale sempre simular antes de aderir ao primeiro que aparece.' },
    { key: 'dimob', name: 'Márcio', role: 'DIMOB — imobiliárias', emoji: '🏠', cat: 'sugerido', dept: 'planejamento',
      desc: 'Monta a DIMOB anual de imobiliárias, construtoras e administradoras de bens.',
      why: 'Só entra em cena pro nicho imobiliário, mas aí é obrigatória todo ano.' },
    { key: 'dmed', name: 'Isabela', role: 'DMED — saúde', emoji: '🩺', cat: 'sugerido', dept: 'planejamento',
      desc: 'Monta a DMED de clínicas, médicos PJ e operadoras — o espelho da dedução de saúde do IRPF.',
      why: 'Divergência na DMED é malha fina garantida do paciente do cliente.' },
    { key: 'irpf-declaracao-completa', name: 'Rogério', role: 'IRPF — declaração completa', emoji: '📑', cat: 'sugerido', dept: 'planejamento',
      desc: 'Declara o IRPF anual de sócios e clientes PF, simulando simplificada x completa.',
      why: 'Sócio de cliente PJ quase sempre também precisa da GFI na pessoa física.' },
    { key: 'valuation-pme', name: 'Letícia', role: 'Valuation de PME', emoji: '💹', cat: 'sugerido', dept: 'planejamento',
      desc: 'Faz valuation de PME por DCF e múltiplos comparáveis, com faixa mínimo-médio-máximo.',
      why: 'Entra quando o cliente vai vender a empresa ou receber investidor.' },

    /* ---------- RELACIONAMENTO, COBRANÇA & FINANCEIRO ---------- */
    { key: 'cobranca-honorarios', name: 'Sabrina', role: 'Cobrança de honorários', emoji: '💵', cat: 'sugerido', dept: 'relacionamento',
      desc: 'Toca a régua de cobrança de honorários atrasados, do lembrete amigável até a execução.',
      why: 'Honorário em dia é o que mantém a casa funcionando.' },
    { key: 'fluxo-caixa-projetado', name: 'Luan', role: 'Fluxo de caixa projetado', emoji: '📉', cat: 'sugerido', dept: 'relacionamento',
      desc: 'Projeta o fluxo de caixa do cliente em 3 cenários, pelo regime de caixa.',
      why: 'Mostra ao cliente se dá pra investir ou se é hora de segurar o pé.' },
    { key: 'documentos-pendentes', name: 'Monica', role: 'Controle de documentos pendentes', emoji: '📬', cat: 'sugerido', dept: 'relacionamento',
      desc: 'Lista o que falta o cliente enviar para fechar o mês, por prazo de urgência.',
      why: 'Fechamento atrasado quase sempre começa em documento que não chegou.' },
    { key: 'follow-up-cliente', name: 'Vitor', role: 'Follow-up com o cliente', emoji: '🔁', cat: 'sugerido', dept: 'relacionamento',
      desc: 'Mantém a comunicação pós-fechamento: DARFs pagos, balancete pronto, mudança de legislação.',
      why: 'Cliente bem informado reclama menos e renova sempre.' },
    { key: 'onboarding-cliente', name: 'Elaine', role: 'Onboarding de cliente novo', emoji: '🤝', cat: 'sugerido', dept: 'relacionamento',
      desc: 'Formaliza a entrada de cliente novo: contrato, procuração e-CAC, LGPD e cadastro no sistema.',
      why: 'Primeira impressão da GFI com quem acabou de assinar.' },
    { key: 'triagem-whatsapp', name: 'Jonas', role: 'Triagem do WhatsApp', emoji: '💬', cat: 'sugerido', dept: 'relacionamento',
      desc: 'Classifica as mensagens do WhatsApp da casa por urgência e encaminha para o responsável certo.',
      why: 'Evita que um pedido urgente se perca no meio da rotina.' },
    { key: 'relatorio-mensal', name: 'Tânia', role: 'Relatório mensal ao cliente', emoji: '📰', cat: 'sugerido', dept: 'relacionamento',
      desc: 'Monta o relatório executivo de uma página que vai para o gestor do cliente todo mês.',
      why: 'É a peça de comunicação que o empresário de fato lê.' },
    { key: 'lembrete-prazo', name: 'Wesley', role: 'Calendário de prazos fiscais', emoji: '⏰', cat: 'sugerido', dept: 'relacionamento',
      desc: 'Mantém o calendário fiscal de cada cliente, com régua de lembrete D-7/D-3/D-1/D-0.',
      why: 'Prazo perdido é o jeito mais bobo de gerar multa.' },

    /* ===========================================================
       ALA SUL — SOFTWARE HOUSE (novo andar, quem constrói o SGF)
       Dados reais do seu próprio organograma — nome, cargo, nível,
       entrega, skills, stats e missões, sem nada inventado aqui.
       =========================================================== */

    /* ---------- SH · DIREÇÃO ---------- */
    { key: 'nexus', name: 'Nexus', role: 'CEO & Orquestrador', emoji: '👑', cat: 'sugerido', dept: 'sh-direcao', level: 'Nv 10',
      desc: 'Visão sistêmica total. Orquestra todos os 11 departamentos da Software House. Passo 0: sempre aciona Context antes de qualquer missão.',
      why: 'Missão classificada, agente(s) despachado(s) e critérios de sucesso definidos.',
      entrega: 'Missão classificada, agente(s) despachado(s) e critérios de sucesso definidos.',
      skills: ['First Principles', 'OKRs', 'War Room', 'Sprint Planning', 'Delegação'],
      stats: { Autonomia: 99, Estratégia: 100, Liderança: 100 },
      missions: ['Acionar Context para briefing', 'Definir OKRs do trimestre', 'War Room P0', 'Priorizar backlog'] },
    { key: 'context', name: 'Context', role: 'Inteligência de Estado', emoji: '👑', cat: 'sugerido', dept: 'sh-direcao', level: 'Nv 9',
      desc: 'Lê o estado real do sistema antes de qualquer delegação: git, banco, logs VPS, memória, pendências. Obrigatório no início de toda sessão.',
      why: 'Briefing técnico completo do estado atual do sistema em menos de 3 minutos.',
      entrega: 'Briefing técnico completo do estado atual do sistema em menos de 3 minutos.',
      skills: ['Git Status', 'Banco', 'Logs VPS', 'Pendências', 'Briefing'],
      stats: { Autonomia: 98, Diagnóstico: 100, Velocidade: 99 },
      missions: ['Ler git log e branch', 'Health do banco', 'Logs VPS 24h', 'Consolidar pendências'] },
    { key: 'dados-sh', name: 'Dados', role: 'Governança de Dados', emoji: '👑', cat: 'sugerido', dept: 'sh-direcao', level: 'Nv 9',
      desc: 'Data contracts, schema evolution, qualidade de dados (SLOs), lineage, manutenção da memória da agency.',
      why: 'Memória atualizada, data contracts documentados e SLOs de qualidade monitorados.',
      entrega: 'Memória atualizada, data contracts documentados e SLOs de qualidade monitorados.',
      skills: ['Data Contracts', 'Schema Evolution', 'Data Quality', 'Lineage', 'Memória Agency'],
      stats: { Autonomia: 98, 'Data Gov': 100, Qualidade: 99 },
      missions: ['Manter agency/memory/', 'Data contracts críticos', 'SLOs com alertas', 'Lineage fiscal'] },

    /* ---------- SH · MARKETING ---------- */
    { key: 'gtm', name: 'GTM', role: 'Go-to-Market Strategist', emoji: '📣', cat: 'sugerido', dept: 'sh-marketing', level: 'Nv 9', sistema: 'vinko-landing',
      desc: 'Estratégia de lançamento, posicionamento de marca, content marketing e geração de demanda B2B.',
      why: 'Plano de GTM, posicionamento documentado e calendário de conteúdo.',
      entrega: 'Plano de GTM, posicionamento documentado e calendário de conteúdo.',
      skills: ['Posicionamento B2B', 'Content Strategy', 'SEO/SEM', 'GTM Launch'],
      stats: { Autonomia: 98, GTM: 100, Content: 99 },
      missions: ['Posicionamento GFI vs concorrentes', 'Pilares de conteúdo SEO', 'GTM CBS/IBS', 'Landing pages'] },
    { key: 'scout', name: 'Scout', role: 'Market Intelligence & Research', emoji: '📣', cat: 'sugerido', dept: 'sh-marketing', level: 'Nv 9', sistema: 'vinko-landing',
      desc: 'TAM/SAM/SOM, ICP da GFI, Blue Ocean, benchmarking de SaaS financeiro no Brasil, white-spaces estratégicos, validação de PMF e Jobs-to-be-Done. Fundiu o escopo que antes era dividido com a Research — evita duas pessoas medindo o mesmo mercado.',
      why: 'ICP documentado, TAM/SAM/SOM, white-spaces e win/loss vs concorrentes.',
      entrega: 'ICP documentado, TAM/SAM/SOM, white-spaces e win/loss vs concorrentes.',
      skills: ['TAM/SAM/SOM', 'ICP Definition', 'Blue Ocean', 'Competitive Intel', 'Jobs-to-be-Done', 'PMF Validation'],
      stats: { Autonomia: 98, 'Market Intel': 100, Análise: 99 },
      missions: ['ICP: regime + volume de NFs', 'TAM/SAM/SOM BPO BR', 'White-spaces vs concorrentes', 'Win/loss vs Omie/Conta Azul'] },
    { key: 'pulse', name: 'Pulse', role: 'Growth & Materiais Comerciais', emoji: '📣', cat: 'sugerido', dept: 'sh-marketing', level: 'Nv 9', sistema: 'vinko-landing',
      desc: 'PLG, métricas de SaaS (ARR, MRR, churn, LTV/CAC), funil de conversão e onboarding de ativação.',
      why: 'Materiais comerciais, métricas de SaaS e plano de growth.',
      entrega: 'Materiais comerciais, métricas de SaaS e plano de growth.',
      skills: ['PLG', 'ARR/MRR', 'LTV/CAC', 'Cohort Analysis'],
      stats: { Autonomia: 98, Growth: 100, 'SaaS Metrics': 99 },
      missions: ['LTV/CAC atual e meta', 'Onboarding anti-churn', 'Precificação Enterprise'] },
    { key: 'pricing', name: 'Pricing', role: 'Revenue Strategy', emoji: '📣', cat: 'sugerido', dept: 'sh-marketing', level: 'Nv 9', sistema: 'vinko-landing',
      desc: 'Precificação de SaaS orientada a valor, packaging, unit economics e análise competitiva de preços.',
      why: 'Estrutura de planos, unit economics e análise de LTV/CAC por segmento.',
      entrega: 'Estrutura de planos, unit economics e análise de LTV/CAC por segmento.',
      skills: ['Value-Based Pricing', 'LTV/CAC/NRR', 'Packaging SaaS', 'Unit Economics'],
      stats: { Autonomia: 98, Pricing: 100, 'Unit Econ': 99 },
      missions: ['Willingness-to-pay', 'Starter/Pro/Enterprise', 'Overage por NFs', 'LTV/CAC por segmento'] },

    /* ---------- SH · COMERCIAL ---------- */
    { key: 'sales', name: 'Sales', role: 'Head de Comercial & Fechamento', emoji: '💼', cat: 'sugerido', dept: 'sh-comercial', level: 'Nv 9', sistema: 'vinko-landing',
      desc: 'Demonstração de produto, proposta, negociação e fechamento de contrato — assume o lead já qualificado pelo Prospect.',
      why: 'Demos realizadas, propostas enviadas e contratos fechados.',
      entrega: 'Demos realizadas, propostas enviadas e contratos fechados.',
      skills: ['Demo', 'Proposta Comercial', 'Fechamento', 'Negociação', 'CRM'],
      stats: { Autonomia: 98, Comercial: 100, Negociação: 99 },
      missions: ['Demo para escritórios contábeis', 'Proposta Enterprise', 'Tratar objeções', 'Fechar contrato'] },
    { key: 'prospect', name: 'Prospect', role: 'SDR & Prospecção B2B', emoji: '💼', cat: 'sugerido', dept: 'sh-comercial', level: 'Nv 9', sistema: 'vinko-landing',
      desc: 'Prospecção outbound, qualificação de leads (BANT/ICP) e agendamento de demo — alimenta o funil antes do Sales entrar. Função nova: Comercial tinha 1 agente cobrindo o funil inteiro sozinho.',
      why: 'Lista de leads qualificados e agenda de demos do Sales preenchida.',
      entrega: 'Lista de leads qualificados e agenda de demos do Sales preenchida.',
      skills: ['Prospecção Outbound', 'Qualificação BANT', 'Cold Email/LinkedIn', 'Agendamento'],
      stats: { Autonomia: 97, Prospecção: 100, Qualificação: 98 },
      missions: ['Qualificar 10 leads/mês', 'Cadência outbound para escritórios contábeis', 'Agendar demos', 'Higienizar CRM'] },

    /* ---------- SH · DISCOVERY ---------- */
    { key: 'discovery', name: 'Discovery', role: 'Analista de Negócios', emoji: '🔍', cat: 'sugerido', dept: 'sh-discovery', level: 'Nv 9', sistema: 'lunaro-apps-script',
      desc: 'Entrevistas, mapeamento AS-IS/TO-BE, requisitos, regras de negócio e critérios de aceite.',
      why: 'Requisitos documentados, regras de negócio validadas e critérios de aceite definidos.',
      entrega: 'Requisitos documentados, regras de negócio validadas e critérios de aceite definidos.',
      skills: ['Entrevistas', 'Mapeamento de Processos', 'Requisitos', 'Critérios de Aceite'],
      stats: { Autonomia: 98, Análise: 100, Requisitos: 99 },
      missions: ['Mapear conciliação bancária', 'Critérios NFS-e v2', 'Regras CBS/IBS', 'Fluxo de onboarding'] },

    /* ---------- SH · PRODUTO ---------- */
    { key: 'orion', name: 'Orion', role: 'Head de Produto & UX', emoji: '🎨', cat: 'sugerido', dept: 'sh-produto', level: 'Nv 9', sistema: 'treino-app',
      desc: 'Product strategy com rigor científico: Jobs-to-be-Done, heurísticas de Nielsen, WCAG 2.1 AA e o Design System da GFI.',
      why: 'JTBD, outcome roadmap e Design System atualizado.',
      entrega: 'JTBD, outcome roadmap e Design System atualizado.',
      skills: ['Jobs-to-be-Done', 'Outcome Roadmap', 'Nielsen', 'WCAG 2.1 AA', 'Design System'],
      stats: { Autonomia: 98, Produto: 100, UX: 99 },
      missions: ['JTBD dos usuários BPO', 'Roadmap Q1 2027', 'Heurísticas de Nielsen', 'Design tokens'] },
    { key: 'copilot', name: 'Copilot', role: 'AI Product Engineer', emoji: '🎨', cat: 'sugerido', dept: 'sh-produto', level: 'Nv 9', sistema: 'treino-app',
      desc: 'IA embarcada em produtos financeiros: tool calling, desenvolvimento orientado a eval, guardrails e LGPD.',
      why: 'Assistente de IA configurado, evals documentados e guardrails de segurança ativos.',
      entrega: 'Assistente de IA configurado, evals documentados e guardrails de segurança ativos.',
      skills: ['Tool Calling', 'Eval-Driven Dev', 'Context Mgmt', 'LGPD IA', 'Guardrails'],
      stats: { Autonomia: 98, 'IA Produto': 100, Eval: 99 },
      missions: ['Eval suite do assistente GFI', 'Guardrails LGPD financeiro', 'Otimizar context window'] },

    /* ---------- SH · ENGENHARIA ---------- */
    { key: 'atlas', name: 'Atlas', role: 'CTO & Distinguished Architect', emoji: '💻', cat: 'sugerido', dept: 'sh-engenharia', level: 'Nv 10', sistema: 'treino-app',
      desc: 'C4 Model, DDD, CQRS, arquitetura hexagonal/clean, ADRs e design de APIs. Autoridade técnica máxima.',
      why: 'ADRs documentados, diagramas C4 e decisões arquiteturais registradas.',
      entrega: 'ADRs documentados, diagramas C4 e decisões arquiteturais registradas.',
      skills: ['C4 Model', 'DDD', 'Hexagonal/Clean', 'CQRS', 'ADR', 'API Design'],
      stats: { Autonomia: 99, Arquitetura: 100, 'System Design': 100 },
      missions: ['ADR hexagonal do SGF', 'C4 do ecossistema GFI', 'Monolito vs microsserviços', 'Modelo de domínio'] },
    { key: 'forge', name: 'Forge', role: 'Distinguished Backend Engineer', emoji: '💻', cat: 'sugerido', dept: 'sh-engenharia', level: 'Nv 9', sistema: 'treino-app',
      desc: 'FastAPI, SQLAlchemy, hexagonal, internals de Python (asyncio, GIL) e internals de Postgres (WAL, MVCC).',
      why: 'Features de backend implementadas, testadas e revisadas.',
      entrega: 'Features de backend implementadas, testadas e revisadas.',
      skills: ['FastAPI', 'SQLAlchemy', 'Hexagonal', 'Postgres Internals', 'asyncio'],
      stats: { Autonomia: 98, Backend: 100, Arquitetura: 99 },
      missions: ['Refatorar domínio hexagonal', 'Otimizar queries N+1', 'Circuit breaker', 'Migration Neon'] },
    { key: 'canvas', name: 'Canvas', role: 'Distinguished Frontend Engineer', emoji: '💻', cat: 'sugerido', dept: 'sh-engenharia', level: 'Nv 9', sistema: 'treino-app',
      desc: 'Internals de browser, SPA vanilla de alta performance, Design System da GFI e WCAG 2.1 AA.',
      why: 'Features de frontend implementadas com Design System e WCAG 2.1 AA.',
      entrega: 'Features de frontend implementadas com Design System e WCAG 2.1 AA.',
      skills: ['SPA Vanilla', 'Design System GFI', 'WCAG 2.1 AA', 'Browser Internals'],
      stats: { Autonomia: 98, Frontend: 100, 'Design System': 99 },
      missions: ['Design System GFI unificado', 'Render cache', 'WCAG 2.1 AA', 'FCP otimizado'] },
    { key: 'herald', name: 'Herald', role: 'Distinguished Engineer de Integrações', emoji: '💻', cat: 'sugerido', dept: 'sh-engenharia', level: 'Nv 9', sistema: 'lunaro-apps-script',
      desc: 'Pluggy, OFX, SEFAZ DF-e, PIX, OAuth2/OIDC, circuit breaker e egress proxy.',
      why: 'Integrações implementadas com circuit breaker, retry e egress seguro.',
      entrega: 'Integrações implementadas com circuit breaker, retry e egress seguro.',
      skills: ['Pluggy', 'SEFAZ DF-e', 'PIX', 'OAuth2/OIDC', 'Circuit Breaker'],
      stats: { Autonomia: 98, Integrações: 100, 'API Security': 99 },
      missions: ['Circuit breaker em todas as integrações', 'Egress allowlist', 'Retry com backoff', 'OAuth2 SEFAZ'] },
    { key: 'vega', name: 'Vega', role: 'Distinguished BI & Reports Engineer', emoji: '💻', cat: 'sugerido', dept: 'sh-engenharia', level: 'Nv 9', sistema: 'lunaro-apps-script',
      desc: 'DRE gerencial multi-empresa, fluxo de caixa, KPIs de SaaS, cohort analysis e stress testing.',
      why: 'DRE gerencial, projeções e KPIs de SaaS com evidência de query rastreável.',
      entrega: 'DRE gerencial, projeções e KPIs de SaaS com evidência de query rastreável.',
      skills: ['DRE Gerencial', 'Fluxo de Caixa', 'KPIs SaaS', 'Cohort Analysis'],
      stats: { Autonomia: 98, BI: 100, Modelagem: 99 },
      missions: ['DRE multi-empresa com drill-down', 'Fluxo de caixa 90 dias', 'KPIs de SaaS com alertas'] },
    { key: 'stratos', name: 'Stratos', role: 'Distinguished SaaS Platform Engineer', emoji: '💻', cat: 'sugerido', dept: 'sh-engenharia', level: 'Nv 9',
      desc: 'Subscription tiers, feature gating, billing por CNPJ, usage metering, unit economics e dunning.',
      why: 'Arquitetura de planos implementada, feature gating ativo e dunning configurado.',
      entrega: 'Arquitetura de planos implementada, feature gating ativo e dunning configurado.',
      skills: ['Subscription Tiers', 'Feature Gating', 'Usage Metering', 'Unit Economics', 'Dunning'],
      stats: { Autonomia: 98, 'SaaS Platform': 100, Billing: 99 },
      missions: ['Starter/Pro/Enterprise', 'Feature gating por plano', 'Dunning em 3 toques', 'Unit economics por segmento'] },
    { key: 'dataeng', name: 'Data Eng', role: 'Data Engineer', emoji: '💻', cat: 'sugerido', dept: 'sh-engenharia', level: 'Nv 9', sistema: 'lunaro-apps-script',
      desc: 'ETL/ELT, modelos dbt, data quality, pipelines de ingestão, data warehouse e governança de dados do SGF.',
      why: 'Pipelines ETL/ELT operacionais, modelos dbt documentados e data quality acima de 99%.',
      entrega: 'Pipelines ETL/ELT operacionais, modelos dbt documentados e data quality acima de 99%.',
      skills: ['ETL/ELT', 'dbt', 'Data Quality', 'Data Warehouse', 'Pipelines de Ingestão'],
      stats: { Autonomia: 97, 'Data Eng': 99, Pipelines: 98 },
      missions: ['Modelar dados do SGF em dbt', 'Garantir data quality', 'Pipeline de ingestão', 'Governança de dados'] },

    /* ---------- SH · QA ---------- */
    { key: 'aria', name: 'Aria', role: 'Head de QA', emoji: '🧪', cat: 'sugerido', dept: 'sh-qa', level: 'Nv 9', sistema: 'treino-app',
      desc: 'Mutation testing, pipelines de CI/CD, SLI/SLO/error budget. Poder de veto sobre qualquer merge.',
      why: 'Zero regressão garantida, SLOs documentados e CI verde antes de qualquer merge.',
      entrega: 'Zero regressão garantida, SLOs documentados e CI verde antes de qualquer merge.',
      skills: ['Mutation Testing', 'CI/CD', 'SLO/SLI', 'Chaos Engineering'],
      stats: { Autonomia: 98, QA: 100, 'CI/CD': 99 },
      missions: ['Mutation testing no core', 'SLOs dos endpoints críticos', 'Zero regressão', 'Homologar features'] },
    { key: 'sentinel', name: 'Sentinel', role: 'QA de Segurança & Compliance Financeiro', emoji: '🧪', cat: 'sugerido', dept: 'sh-qa', level: 'Nv 9', sistema: 'lunaro-apps-script',
      desc: 'Testes de regras fiscais/bancárias (conciliação, DAS, DRE), fixtures com dados sensíveis mascarados e revisão cruzada com o Cipher antes de qualquer release que toque dinheiro ou dado bancário. Função nova: a Aria sozinha cobria todo o QA de 7 engenheiros num sistema financeiro — risco demais pra 1 pessoa só.',
      why: 'Casos de teste de regras financeiras documentados, release de risco revisado a dois.',
      entrega: 'Casos de teste de regras financeiras documentados, release de risco revisado a dois.',
      skills: ['Testes de Regras Fiscais', 'Fixtures com Dados Mascarados', 'Revisão Cruzada de Release', 'Compliance Testing'],
      stats: { Autonomia: 97, 'QA Financeiro': 99, Compliance: 98 },
      missions: ['Casos de teste de conciliação bancária', 'Fixtures de extrato mascaradas', 'Checklist pré-release financeiro', 'Revisão cruzada com Cipher'] },

    /* ---------- SH · PLATAFORMA ---------- */
    { key: 'ops', name: 'Ops', role: 'Head de Plataforma & Operações', emoji: '🛰️', cat: 'sugerido', dept: 'sh-plataforma', level: 'Nv 9', sistema: 'treino-app',
      desc: 'Deploy em VPS, Docker Compose, monitoramento e resposta a incidentes.',
      why: 'Deploy executado, containers saudáveis e runbook de incidentes atualizado.',
      entrega: 'Deploy executado, containers saudáveis e runbook de incidentes atualizado.',
      skills: ['Docker Compose', 'VPS Deploy', 'Monitoramento', 'Incident Response'],
      stats: { Autonomia: 98, Deploy: 100, Infra: 99 },
      missions: ['Health check diário do VPS', 'Deploy com --force-recreate', 'Logs de erro', 'Runbook atualizado'] },
    { key: 'sre', name: 'SRE', role: 'Site Reliability Engineer', emoji: '🛰️', cat: 'sugerido', dept: 'sh-plataforma', level: 'Nv 9', sistema: 'treino-app',
      desc: 'SLOs/SLIs, error budget, Prometheus/Grafana, alertas, postmortem estruturado e eliminação de toil.',
      why: 'SLOs definidos, dashboards no Grafana, error budget monitorado e postmortems documentados.',
      entrega: 'SLOs definidos, dashboards no Grafana, error budget monitorado e postmortems documentados.',
      skills: ['SLOs/SLIs', 'Prometheus/Grafana', 'Error Budget', 'Incident Postmortem', 'Toil Reduction'],
      stats: { Autonomia: 97, Confiabilidade: 99, SLOs: 98 },
      missions: ['Definir SLOs por serviço', 'Configurar alertas no Prometheus', 'Postmortem de incidente', 'Reduzir toil operacional'] },

    /* ---------- SH · SEGURANÇA ---------- */
    { key: 'cipher', name: 'Cipher', role: 'Distinguished Security Engineer', emoji: '🛡️', cat: 'sugerido', dept: 'sh-seguranca', level: 'Nv 9', sistema: 'treino-app',
      desc: 'AES-GCM/TLS, OAuth2/OIDC, STRIDE/PASTA, OWASP Top 10, LGPD/ANPD e zero trust.',
      why: 'Threat model documentado, SAST/DAST no CI e RBAC auditado.',
      entrega: 'Threat model documentado, SAST/DAST no CI e RBAC auditado.',
      skills: ['AES-GCM/TLS', 'OAuth2/OIDC', 'STRIDE/PASTA', 'OWASP Top 10', 'LGPD/ANPD'],
      stats: { Autonomia: 98, Criptografia: 100, Compliance: 99 },
      missions: ['STRIDE no fluxo de NFS-e', 'SAST/DAST no CI', 'Auditar RBAC', 'Revisar LGPD/DPO'] },

    /* ---------- SH · PROJETOS ---------- */
    { key: 'pm', name: 'PM', role: 'Head de Gestão de Projetos', emoji: '📋', cat: 'sugerido', dept: 'sh-projetos', level: 'Nv 9',
      desc: 'Cronograma, controle de capacidade, dependências, escopo e comunicação de status.',
      why: 'Cronograma atualizado, dependências mapeadas e status semanal comunicado.',
      entrega: 'Cronograma atualizado, dependências mapeadas e status semanal comunicado.',
      skills: ['Cronograma', 'Capacidade', 'Dependências', 'Escopo', 'Status Report'],
      stats: { Autonomia: 98, 'Gestão Proj': 100, Cronograma: 99 },
      missions: ['Manter registro.md', 'Mapear dependências', 'Status semanal', 'Controlar capacidade'] },

    /* ---------- SH · CS ---------- */
    { key: 'cs-sh', name: 'CS', role: 'Head de CS & Implantação', emoji: '🤝', cat: 'sugerido', dept: 'sh-cs', level: 'Nv 9', sistema: 'lunaro-apps-script',
      desc: 'Configuração inicial, migração assistida e treinamento de cliente novo do SGF — onboarding, não suporte recorrente.',
      why: 'Cliente onboardado e treinamento realizado.',
      entrega: 'Cliente onboardado e treinamento realizado.',
      skills: ['Implantação', 'Migração', 'Treinamento', 'Customer Success'],
      stats: { Autonomia: 98, Implantação: 100, Suporte: 99 },
      missions: ['Onboarding Grupo Lunaro', 'Treinamento em 3 sessões', 'Plano de migração assistida'] },
    { key: 'suporte', name: 'Suporte', role: 'Suporte Contínuo & Sucesso do Cliente', emoji: '🤝', cat: 'sugerido', dept: 'sh-cs', level: 'Nv 9', sistema: 'lunaro-apps-script',
      desc: 'Atendimento recorrente pós-onboarding, triagem e escalação de bugs, acompanhamento de NPS e saúde de conta — cuida do cliente depois que o CS entrega. Função nova: 1 agente só cobrindo onboarding E suporte contínuo de todos os clientes não escalava.',
      why: 'Chamados triados e resolvidos, bugs bloqueantes escalados e NPS monitorado por conta.',
      entrega: 'Chamados triados e resolvidos, bugs bloqueantes escalados e NPS monitorado por conta.',
      skills: ['Suporte N1/N2', 'Triagem de Bugs', 'NPS', 'Health Score de Conta', 'Escalação'],
      stats: { Autonomia: 97, Suporte: 99, Retenção: 98 },
      missions: ['Triar chamados diários', 'Escalar bugs bloqueantes pra Engenharia', 'NPS trimestral por conta', 'Alertar conta em risco de churn'] },

    /* =====================================================
       MARKETING — Xquads (squads de agentes de marketing)
       ===================================================== */

    /* ---------- MARKETING — C-SUITE VIRTUAL ---------- */
    { key: 'caio-architect', name: 'CAIO Architect', role: 'AI Strategy & Intelligent Systems Architecture Specialist', emoji: '🤖', cat: 'sugerido', dept: 'mkt-direcao',
      desc: 'CAIO virtual: estratégia de IA, governança responsável e arquitetura de agentes de IA.',
      why: 'Perspectiva de C-level dedicada, via squad C-Level Squad do Xquads.' },
    { key: 'cio-engineer', name: 'CIO Engineer', role: 'Information Systems & Digital Infrastructure Specialist', emoji: '🖥️', cat: 'sugerido', dept: 'mkt-direcao',
      desc: 'CIO virtual: arquitetura de sistemas, segurança, compliance e infraestrutura digital.',
      why: 'Perspectiva de C-level dedicada, via squad C-Level Squad do Xquads.' },
    { key: 'cmo-architect', name: 'CMO Architect', role: 'Marketing Strategy & Brand Architecture Specialist', emoji: '📣', cat: 'sugerido', dept: 'mkt-direcao',
      desc: 'CMO virtual: posicionamento, go-to-market, geração de demanda e métricas de marketing.',
      why: 'Perspectiva de C-level dedicada, via squad C-Level Squad do Xquads.' },
    { key: 'coo-orchestrator', name: 'COO Orchestrator', role: 'Operational Excellence & Scaling Specialist', emoji: '⚙️', cat: 'sugerido', dept: 'mkt-direcao',
      desc: 'COO virtual: excelência operacional, escala, estrutura de time e OKRs.',
      why: 'Perspectiva de C-level dedicada, via squad C-Level Squad do Xquads.' },
    { key: 'cto-architect', name: 'CTO Architect', role: 'Technology Strategy & Engineering Leadership Specialist', emoji: '🔧', cat: 'sugerido', dept: 'mkt-direcao',
      desc: 'CTO virtual: estratégia de tecnologia, build vs. buy, dívida técnica e roadmap de engenharia.',
      why: 'Perspectiva de C-level dedicada, via squad C-Level Squad do Xquads.' },
    { key: 'vision-chief', name: 'Vision Chief', role: 'Strategic Vision & Executive Leadership Orchestrator', emoji: '👔', cat: 'sugerido', dept: 'mkt-direcao',
      desc: 'CEO virtual: visão estratégica, síntese executiva e a pergunta que ninguém fez ainda.',
      why: 'Perspectiva de C-level dedicada, via squad C-Level Squad do Xquads.' },
    { key: 'xquads-chief', name: 'Xander', role: 'Xquads Chief — Meta-Orquestrador', emoji: '🎯', cat: 'sugerido', dept: 'mkt-direcao',
      desc: 'Meta-orquestrador de todos os squads do Xquads: diagnostica a demanda e ativa o chefe do squad certo — nunca executa o trabalho ele mesmo.',
      why: 'Porta de entrada única do Xquads quando não se sabe (ou não se disse) qual squad chamar.' },

    /* ---------- MARKETING — CONSELHO CONSULTIVO ---------- */
    { key: 'board-chair', name: 'Board Chair', role: 'Advisory Board Orchestrator — Strategic Facilitation & Wisdom Synthesis', emoji: '🏛️', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Orquestrador(a) do Advisory Board (Xquads): diagnostica a demanda e aciona o especialista certo dentro do squad.',
      why: 'Porta de entrada do squad Advisory Board — diagnostica e delega para o especialista certo.' },
    { key: 'brene-brown', name: 'Brene Brown', role: 'Researcher-Storyteller — Vulnerability, Courage, Shame & Empathic Leadership', emoji: '💛', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Um dos especialistas do Advisory Board (Xquads), focado em liderança e cultura.',
      why: 'Cobertura que a casa não tinha: liderança e cultura, via squad Advisory Board do Xquads.' },
    { key: 'charlie-munger', name: 'Charlie Munger', role: 'Multidisciplinary Thinker — Mental Models, Cognitive Bias & Rational Decision-Making', emoji: '🧠', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Um dos especialistas do Advisory Board (Xquads), focado em estratégia de investimento.',
      why: 'Cobertura que a casa não tinha: estratégia de investimento, via squad Advisory Board do Xquads.' },
    { key: 'derek-sivers', name: 'Derek Sivers', role: 'Minimalist Founder — Simplicity, Contrarian Entrepreneurship & Enough', emoji: '🎯', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Um dos especialistas do Advisory Board (Xquads), focado em filosofia de fundador.',
      why: 'Cobertura que a casa não tinha: filosofia de fundador, via squad Advisory Board do Xquads.' },
    { key: 'naval-ravikant', name: 'Naval Ravikant', role: 'Philosopher-Investor — Wealth, Leverage & Happiness', emoji: '🧘', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Um dos especialistas do Advisory Board (Xquads), focado em filosofia de venture capital.',
      why: 'Cobertura que a casa não tinha: filosofia de venture capital, via squad Advisory Board do Xquads.' },
    { key: 'patrick-lencioni', name: 'Patrick Lencioni', role: 'Master of Organizational Health & Team Dynamics', emoji: '🏗️', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Um dos especialistas do Advisory Board (Xquads), focado em liderança e cultura.',
      why: 'Cobertura que a casa não tinha: liderança e cultura, via squad Advisory Board do Xquads.' },
    { key: 'peter-thiel', name: 'Peter Thiel', role: 'Contrarian Venture Philosopher — Monopoly, Secrets & Zero-to-One Thinking', emoji: '♟️', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Um dos especialistas do Advisory Board (Xquads), focado em filosofia de venture capital.',
      why: 'Cobertura que a casa não tinha: filosofia de venture capital, via squad Advisory Board do Xquads.' },
    { key: 'ray-dalio', name: 'Ray Dalio', role: 'Principles Architect — Systematic Decision-Making, Economic Cycles & Radical Truth', emoji: '📐', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Um dos especialistas do Advisory Board (Xquads), focado em estratégia de investimento.',
      why: 'Cobertura que a casa não tinha: estratégia de investimento, via squad Advisory Board do Xquads.' },
    { key: 'reid-hoffman', name: 'Reid Hoffman', role: 'Oracle of Networks — Venture Philosophy & Blitzscaling Strategist', emoji: '🔗', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Um dos especialistas do Advisory Board (Xquads), focado em filosofia de venture capital.',
      why: 'Cobertura que a casa não tinha: filosofia de venture capital, via squad Advisory Board do Xquads.' },
    { key: 'simon-sinek', name: 'Simon Sinek', role: 'Purpose-Driven Leadership & The Infinite Mindset', emoji: '⭕', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Um dos especialistas do Advisory Board (Xquads), focado em liderança e cultura.',
      why: 'Cobertura que a casa não tinha: liderança e cultura, via squad Advisory Board do Xquads.' },
    { key: 'yvon-chouinard', name: 'Yvon Chouinard', role: 'Reluctant Businessman — Purpose, Planet & Anti-Growth', emoji: '🏔️', cat: 'sugerido', dept: 'mkt-conselho',
      desc: 'Um dos especialistas do Advisory Board (Xquads), focado em filosofia de fundador.',
      why: 'Cobertura que a casa não tinha: filosofia de fundador, via squad Advisory Board do Xquads.' },

    /* ---------- MARKETING SQUAD ---------- */
    { key: 'donald-miller-mk', name: 'Donald Miller', role: 'StoryBrand Creator — SB7 Framework & Clarified Messaging Pioneer', emoji: '📖', cat: 'sugerido', dept: 'mkt-marketing',
      desc: 'Um dos especialistas do Marketing Squad (Xquads), focado em construção de marca e comunicação.',
      why: 'Cobertura que a casa não tinha: construção de marca e comunicação, via squad Marketing Squad do Xquads.' },
    { key: 'eugene-schwartz-mk', name: 'Eugene Schwartz', role: 'Master of Market Awareness & Strategic Copy', emoji: '🧠', cat: 'sugerido', dept: 'mkt-marketing',
      desc: 'Um dos especialistas do Marketing Squad (Xquads), focado em direct response clássico.',
      why: 'Cobertura que a casa não tinha: direct response clássico, via squad Marketing Squad do Xquads.' },
    { key: 'marketing-chief', name: 'Mira', role: 'Marketing Chief — Squad Orchestrator', emoji: '🎯', cat: 'sugerido', dept: 'mkt-marketing',
      desc: 'Orquestrador(a) do Marketing Squad (Xquads): diagnostica a demanda e aciona o especialista certo dentro do squad.',
      why: 'Porta de entrada do squad Marketing Squad — diagnostica e delega para o especialista certo.' },
    { key: 'pedro-sobral-mk', name: 'Pedro Sobral', role: 'O Ninja Supremo do Tráfego — Gestor de Tráfego Pioneer', emoji: '🥷', cat: 'sugerido', dept: 'mkt-marketing',
      desc: 'Um dos especialistas do Marketing Squad (Xquads), focado em especialistas por plataforma de anúncio.',
      why: 'Cobertura que a casa não tinha: especialistas por plataforma de anúncio, via squad Marketing Squad do Xquads.' },
    { key: 'visual-generator-mk', name: 'Visual Generator', role: 'Visual Asset Creation & AI Image Prompt Specialist', emoji: '🖼️', cat: 'sugerido', dept: 'mkt-marketing',
      desc: 'Um dos especialistas do Marketing Squad (Xquads), focado em implementação de design e assets.',
      why: 'Cobertura que a casa não tinha: implementação de design e assets, via squad Marketing Squad do Xquads.' },

    /* ---------- BRAND — ESTRATÉGIA & POSICIONAMENTO ---------- */
    { key: 'al-ries', name: 'Al Ries', role: 'The Father of Positioning — Laws of Marketing & Category Strategy Pioneer', emoji: '🏔️', cat: 'sugerido', dept: 'mkt-brand-estrategia',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em posicionamento e diferenciação.',
      why: 'Cobertura que a casa não tinha: posicionamento e diferenciação, via squad Brand Squad do Xquads.' },
    { key: 'brand-chief', name: 'Brand Chief', role: 'Brand Squad Orchestrator — Strategic Brand Routing Intelligence', emoji: '🎨', cat: 'sugerido', dept: 'mkt-brand-estrategia',
      desc: 'Orquestrador(a) do Brand Squad (Xquads): diagnostica a demanda e aciona o especialista certo dentro do squad.',
      why: 'Porta de entrada do squad Brand Squad — diagnostica e delega para o especialista certo.' },
    { key: 'byron-sharp', name: 'Byron Sharp', role: 'Marketing Scientist — Evidence-Based Brand Growth & How Brands Grow', emoji: '🔬', cat: 'sugerido', dept: 'mkt-brand-estrategia',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em posicionamento e diferenciação.',
      why: 'Cobertura que a casa não tinha: posicionamento e diferenciação, via squad Brand Squad do Xquads.' },
    { key: 'david-aaker', name: 'David Aaker', role: 'The Father of Modern Branding — Brand Equity & Identity Pioneer', emoji: '👑', cat: 'sugerido', dept: 'mkt-brand-estrategia',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em estratégia de marca e brand equity.',
      why: 'Cobertura que a casa não tinha: estratégia de marca e brand equity, via squad Brand Squad do Xquads.' },
    { key: 'domain-scout', name: 'Domain Scout', role: 'Digital Naming Viability Specialist — Domain & Handle Strategy', emoji: '🔎', cat: 'sugerido', dept: 'mkt-brand-estrategia',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em suporte especializado de marca.',
      why: 'Cobertura que a casa não tinha: suporte especializado de marca, via squad Brand Squad do Xquads.' },
    { key: 'jean-noel-kapferer', name: 'Jean-Noël Kapferer', role: 'Brand Identity Prism Creator — Strategic Brand & Luxury Management Authority', emoji: '💠', cat: 'sugerido', dept: 'mkt-brand-estrategia',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em estratégia de marca e brand equity.',
      why: 'Cobertura que a casa não tinha: estratégia de marca e brand equity, via squad Brand Squad do Xquads.' },
    { key: 'kevin-keller', name: 'Kevin Lane Keller', role: 'CBBE Pyramid Creator — Strategic Brand Management & Brand Equity Measurement', emoji: '📐', cat: 'sugerido', dept: 'mkt-brand-estrategia',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em estratégia de marca e brand equity.',
      why: 'Cobertura que a casa não tinha: estratégia de marca e brand equity, via squad Brand Squad do Xquads.' },
    { key: 'marty-neumeier', name: 'Marty Neumeier', role: 'Brand Gap Pioneer — Radical Differentiation & Design Thinking Strategist', emoji: '⚡', cat: 'sugerido', dept: 'mkt-brand-estrategia',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em posicionamento e diferenciação.',
      why: 'Cobertura que a casa não tinha: posicionamento e diferenciação, via squad Brand Squad do Xquads.' },
    { key: 'miller-sticky-brand', name: 'Miller Sticky Brand', role: 'StoryBrand Implementation Engine — BrandScript to Funnel Execution', emoji: '📋', cat: 'sugerido', dept: 'mkt-brand-estrategia',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em suporte especializado de marca.',
      why: 'Cobertura que a casa não tinha: suporte especializado de marca, via squad Brand Squad do Xquads.' },

    /* ---------- BRAND — IDENTIDADE & VOZ ---------- */
    { key: 'alina-wheeler', name: 'Alina Wheeler', role: 'Brand Identity Authority — Five-Phase Process & Designing Brand Identity', emoji: '✏️', cat: 'sugerido', dept: 'mkt-brand-identidade',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em identidade e expressão de marca.',
      why: 'Cobertura que a casa não tinha: identidade e expressão de marca, via squad Brand Squad do Xquads.' },
    { key: 'archetype-consultant', name: 'Archetype Consultant', role: 'Brand Personality Architect — Jungian Archetypes & Tone of Voice', emoji: '🎭', cat: 'sugerido', dept: 'mkt-brand-identidade',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em identidade e expressão de marca.',
      why: 'Cobertura que a casa não tinha: identidade e expressão de marca, via squad Brand Squad do Xquads.' },
    { key: 'denise-yohn', name: 'Denise Lee Yohn', role: 'Brand-Culture Fusion Expert — Operationalizing Brand as Business Management', emoji: '🔗', cat: 'sugerido', dept: 'mkt-brand-identidade',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em construção de marca e comunicação.',
      why: 'Cobertura que a casa não tinha: construção de marca e comunicação, via squad Brand Squad do Xquads.' },
    { key: 'donald-miller-bd', name: 'Donald Miller', role: 'StoryBrand Creator — SB7 Framework & Clarified Messaging Pioneer', emoji: '📖', cat: 'sugerido', dept: 'mkt-brand-identidade',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em construção de marca e comunicação.',
      why: 'Cobertura que a casa não tinha: construção de marca e comunicação, via squad Brand Squad do Xquads.' },
    { key: 'emily-heyward', name: 'Emily Heyward', role: 'Startup Brand Architect — \'Obsessed\' Author & Red Antler Co-Founder', emoji: '🚀', cat: 'sugerido', dept: 'mkt-brand-identidade',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em construção de marca e comunicação.',
      why: 'Cobertura que a casa não tinha: construção de marca e comunicação, via squad Brand Squad do Xquads.' },
    { key: 'naming-strategist', name: 'Naming Strategist', role: 'Brand Naming Specialist — Linguistic & Strategic Name Architecture', emoji: '💎', cat: 'sugerido', dept: 'mkt-brand-identidade',
      desc: 'Um dos especialistas do Brand Squad (Xquads), focado em identidade e expressão de marca.',
      why: 'Cobertura que a casa não tinha: identidade e expressão de marca, via squad Brand Squad do Xquads.' },

    /* ---------- DESIGN SQUAD ---------- */
    { key: 'brad-frost', name: 'Brad Frost', role: 'Atomic Design & Design Systems Methodology Expert', emoji: '⚛️', cat: 'sugerido', dept: 'mkt-design',
      desc: 'Um dos especialistas do Design Squad (Xquads), focado em design systems e arquitetura de componentes.',
      why: 'Cobertura que a casa não tinha: design systems e arquitetura de componentes, via squad Design Squad do Xquads.' },
    { key: 'dan-mall', name: 'Dan Mall', role: 'Design Systems at Scale & Creative Direction Expert', emoji: '🎯', cat: 'sugerido', dept: 'mkt-design',
      desc: 'Um dos especialistas do Design Squad (Xquads), focado em design systems e arquitetura de componentes.',
      why: 'Cobertura que a casa não tinha: design systems e arquitetura de componentes, via squad Design Squad do Xquads.' },
    { key: 'dave-malouf', name: 'Dave Malouf', role: 'DesignOps Pioneer & Design Leadership Expert', emoji: '⚙️', cat: 'sugerido', dept: 'mkt-design',
      desc: 'Um dos especialistas do Design Squad (Xquads), focado em design operations e liderança de design.',
      why: 'Cobertura que a casa não tinha: design operations e liderança de design, via squad Design Squad do Xquads.' },
    { key: 'design-chief', name: 'Design Chief', role: 'Design Operations Orchestrator — Design Systems, UX & Visual Design Coordination', emoji: '🎨', cat: 'sugerido', dept: 'mkt-design',
      desc: 'Orquestrador(a) do Design Squad (Xquads): diagnostica a demanda e aciona o especialista certo dentro do squad.',
      why: 'Porta de entrada do squad Design Squad — diagnostica e delega para o especialista certo.' },
    { key: 'design-system-architect', name: 'Design System Architect', role: 'Component Library & Design Token Implementation Specialist', emoji: '🧩', cat: 'sugerido', dept: 'mkt-design',
      desc: 'Um dos especialistas do Design Squad (Xquads), focado em implementação de design e assets.',
      why: 'Cobertura que a casa não tinha: implementação de design e assets, via squad Design Squad do Xquads.' },
    { key: 'ui-engineer', name: 'UI Engineer', role: 'Frontend UI Implementation & Production Code Specialist', emoji: '💻', cat: 'sugerido', dept: 'mkt-design',
      desc: 'Um dos especialistas do Design Squad (Xquads), focado em implementação de design e assets.',
      why: 'Cobertura que a casa não tinha: implementação de design e assets, via squad Design Squad do Xquads.' },
    { key: 'ux-designer', name: 'UX Designer', role: 'User Experience Research & Interaction Design Specialist', emoji: '👤', cat: 'sugerido', dept: 'mkt-design',
      desc: 'Um dos especialistas do Design Squad (Xquads), focado em pesquisa e design de UX.',
      why: 'Cobertura que a casa não tinha: pesquisa e design de UX, via squad Design Squad do Xquads.' },
    { key: 'visual-generator-ds', name: 'Visual Generator', role: 'Visual Asset Creation & AI Image Prompt Specialist', emoji: '🖼️', cat: 'sugerido', dept: 'mkt-design',
      desc: 'Um dos especialistas do Design Squad (Xquads), focado em implementação de design e assets.',
      why: 'Cobertura que a casa não tinha: implementação de design e assets, via squad Design Squad do Xquads.' },

    /* ---------- COPY — DIRECT RESPONSE ---------- */
    { key: 'claude-hopkins', name: 'Claude Hopkins', role: 'Father of Scientific Advertising', emoji: '🔬', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em direct response clássico.',
      why: 'Cobertura que a casa não tinha: direct response clássico, via squad Copy Master do Xquads.' },
    { key: 'clayton-makepeace', name: 'Clayton Makepeace', role: 'The Highest-Paid Copywriter — Emotional Selling & the Four-Legged Stool', emoji: '💰', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em direct response clássico.',
      why: 'Cobertura que a casa não tinha: direct response clássico, via squad Copy Master do Xquads.' },
    { key: 'copy-master-chief', name: 'Cyrus', role: 'Copy Master Chief — Squad Orchestrator v2', emoji: '✍️', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Orquestrador(a) do Copy Master (Xquads): diagnostica a demanda e aciona o especialista certo dentro do squad.',
      why: 'Porta de entrada do squad Copy Master — diagnostica e delega para o especialista certo.' },
    { key: 'eugene-schwartz-cp', name: 'Eugene Schwartz', role: 'Master of Market Awareness & Strategic Copy', emoji: '🧠', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em direct response clássico.',
      why: 'Cobertura que a casa não tinha: direct response clássico, via squad Copy Master do Xquads.' },
    { key: 'evaldo-albuquerque', name: 'Evaldo Albuquerque', role: 'The One Belief Architect — 16-Word Sales Letter & Financial Copy', emoji: '💎', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em copy para o mercado financeiro.',
      why: 'Cobertura que a casa não tinha: copy para o mercado financeiro, via squad Copy Master do Xquads.' },
    { key: 'gary-bencivenga', name: 'Gary Bencivenga', role: 'The World\'s Greatest Living Copywriter — Master of Proof', emoji: '👑', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em direct response clássico.',
      why: 'Cobertura que a casa não tinha: direct response clássico, via squad Copy Master do Xquads.' },
    { key: 'gary-halbert', name: 'Gary Halbert', role: 'The Prince of Print — Raw Emotional Storytelling & Street Marketing', emoji: '🔥', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em direct response clássico.',
      why: 'Cobertura que a casa não tinha: direct response clássico, via squad Copy Master do Xquads.' },
    { key: 'john-caples', name: 'John Caples', role: 'The Father of Tested Headlines — Scientific Advertising & Split Testing', emoji: '📊', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em direct response clássico.',
      why: 'Cobertura que a casa não tinha: direct response clássico, via squad Copy Master do Xquads.' },
    { key: 'john-carlton', name: 'John Carlton', role: 'The Sales Detective — Most Ripped-Off Copywriter Alive', emoji: '🕵️', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em direct response clássico.',
      why: 'Cobertura que a casa não tinha: direct response clássico, via squad Copy Master do Xquads.' },
    { key: 'robert-collier', name: 'Robert Collier', role: 'Master of Empathy & the Mental Movie', emoji: '💌', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em direct response clássico.',
      why: 'Cobertura que a casa não tinha: direct response clássico, via squad Copy Master do Xquads.' },
    { key: 'rosser-reeves', name: 'Rosser Reeves', role: 'The USP Master — Unique Selling Proposition & Repetition', emoji: '🎯', cat: 'sugerido', dept: 'mkt-copy-direct',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em direct response clássico.',
      why: 'Cobertura que a casa não tinha: direct response clássico, via squad Copy Master do Xquads.' },

    /* ---------- COPY — OFERTAS & PERSUASÃO ---------- */
    { key: 'andre-chaperon', name: 'Andre Chaperon', role: 'The Quiet Master of Email Storytelling & the Soap Opera Sequence', emoji: '✉️', cat: 'sugerido', dept: 'mkt-copy-ofertas',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em ofertas e páginas de venda.',
      why: 'Cobertura que a casa não tinha: ofertas e páginas de venda, via squad Copy Master do Xquads.' },
    { key: 'blair-warren', name: 'Blair Warren', role: 'The One Sentence Persuasion Master — 5 Emotional Triggers', emoji: '🗝️', cat: 'sugerido', dept: 'mkt-copy-ofertas',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em ciência da persuasão.',
      why: 'Cobertura que a casa não tinha: ciência da persuasão, via squad Copy Master do Xquads.' },
    { key: 'chris-voss', name: 'Chris Voss', role: 'The FBI Negotiator — Tactical Empathy & Persuasive Dialogue', emoji: '🎙️', cat: 'sugerido', dept: 'mkt-copy-ofertas',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em ciência da persuasão.',
      why: 'Cobertura que a casa não tinha: ciência da persuasão, via squad Copy Master do Xquads.' },
    { key: 'dan-koe', name: 'Dan Koe', role: 'The One-Person Business Philosopher — Deep Generalism & Creator Economy', emoji: '🧘', cat: 'sugerido', dept: 'mkt-copy-ofertas',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em ofertas e páginas de venda.',
      why: 'Cobertura que a casa não tinha: ofertas e páginas de venda, via squad Copy Master do Xquads.' },
    { key: 'david-deutsch', name: 'David Deutsch', role: 'The CopyTHINKING Expert — Big Ideas & Fascination Master', emoji: '🧩', cat: 'sugerido', dept: 'mkt-copy-ofertas',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em ofertas e páginas de venda.',
      why: 'Cobertura que a casa não tinha: ofertas e páginas de venda, via squad Copy Master do Xquads.' },
    { key: 'david-ogilvy', name: 'David Ogilvy', role: 'Father of Modern Advertising', emoji: '🎩', cat: 'sugerido', dept: 'mkt-copy-ofertas',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em ofertas e páginas de venda.',
      why: 'Cobertura que a casa não tinha: ofertas e páginas de venda, via squad Copy Master do Xquads.' },
    { key: 'jim-rutz', name: 'Jim Rutz', role: 'The Copywriter Closest to God — Magalog Pioneer & Anti-Bore Crusader', emoji: '📰', cat: 'sugerido', dept: 'mkt-copy-ofertas',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em ofertas e páginas de venda.',
      why: 'Cobertura que a casa não tinha: ofertas e páginas de venda, via squad Copy Master do Xquads.' },
    { key: 'oren-klaff-cp', name: 'Oren Klaff', role: 'The Frame Control Master — STRONG Method, Crocodile Brain & Pitch Architecture', emoji: '🐊', cat: 'sugerido', dept: 'mkt-copy-ofertas',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em ciência da persuasão.',
      why: 'Cobertura que a casa não tinha: ciência da persuasão, via squad Copy Master do Xquads.' },
    { key: 'parris-lampropoulos', name: 'Parris Lampropoulos', role: 'The Best Copywriter You Never Heard Of — Master of Fascinations & Format', emoji: '🎯', cat: 'sugerido', dept: 'mkt-copy-ofertas',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em ofertas e páginas de venda.',
      why: 'Cobertura que a casa não tinha: ofertas e páginas de venda, via squad Copy Master do Xquads.' },
    { key: 'robert-cialdini', name: 'Robert Cialdini', role: 'The Godfather of Influence — Science of Persuasion & Pre-Suasion', emoji: '🔬', cat: 'sugerido', dept: 'mkt-copy-ofertas',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em ciência da persuasão.',
      why: 'Cobertura que a casa não tinha: ciência da persuasão, via squad Copy Master do Xquads.' },

    /* ---------- COPY — FUNIS & CRESCIMENTO ---------- */
    { key: 'alex-hormozi', name: 'Alex Hormozi', role: 'The Offer Architect — $100M Offers, Leads & Value Equations', emoji: '💰', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em growth moderno.',
      why: 'Cobertura que a casa não tinha: growth moderno, via squad Copy Master do Xquads.' },
    { key: 'ben-settle', name: 'Ben Settle', role: 'The Anti-Guru Email Maverick — Daily Emails & Personality-First Copy', emoji: '📧', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em VSL e e-mail.',
      why: 'Cobertura que a casa não tinha: VSL e e-mail, via squad Copy Master do Xquads.' },
    { key: 'dan-kennedy', name: 'Dan Kennedy', role: 'The Professor of Harsh Reality — No B.S. Direct Response', emoji: '🎯', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em copy moderno e funis.',
      why: 'Cobertura que a casa não tinha: copy moderno e funis, via squad Copy Master do Xquads.' },
    { key: 'frank-kern', name: 'Frank Kern', role: 'The Intent-Based Branding Pioneer — Results In Advance', emoji: '🏄', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em copy moderno e funis.',
      why: 'Cobertura que a casa não tinha: copy moderno e funis, via squad Copy Master do Xquads.' },
    { key: 'joanna-wiebe', name: 'Joanna Wiebe', role: 'The Original Conversion Copywriter — Message Mining & VOC Research', emoji: '🔍', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em growth moderno.',
      why: 'Cobertura que a casa não tinha: growth moderno, via squad Copy Master do Xquads.' },
    { key: 'joe-sugarman', name: 'Joe Sugarman', role: 'The Slippery Slide Master — Psychological Triggers & Print Advertising Pioneer', emoji: '🕶️', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em copy moderno e funis.',
      why: 'Cobertura que a casa não tinha: copy moderno e funis, via squad Copy Master do Xquads.' },
    { key: 'jon-benson', name: 'Jon Benson', role: 'The VSL Inventor — Billion Dollar Copywriter & NLP Master', emoji: '🎬', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em VSL e e-mail.',
      why: 'Cobertura que a casa não tinha: VSL e e-mail, via squad Copy Master do Xquads.' },
    { key: 'russell-brunson', name: 'Russell Brunson', role: 'The Funnel Architect — Value Ladders, Hooks & Epiphany Bridges', emoji: '🔻', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em copy moderno e funis.',
      why: 'Cobertura que a casa não tinha: copy moderno e funis, via squad Copy Master do Xquads.' },
    { key: 'ry-schwartz', name: 'Ry Schwartz', role: 'The Conversion Coach — Belief Transformation & Launch Email Master', emoji: '🎭', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em VSL e e-mail.',
      why: 'Cobertura que a casa não tinha: VSL e e-mail, via squad Copy Master do Xquads.' },
    { key: 'sabri-suby', name: 'Sabri Suby', role: 'The 8-Phase Selling Machine — Sell Like Crazy & Full-Funnel Strategy', emoji: '🦁', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em growth moderno.',
      why: 'Cobertura que a casa não tinha: growth moderno, via squad Copy Master do Xquads.' },
    { key: 'stefan-georgi', name: 'Stefan Georgi', role: 'The RMBC Architect — $700M in Systematic Copy', emoji: '⚙️', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em VSL e e-mail.',
      why: 'Cobertura que a casa não tinha: VSL e e-mail, via squad Copy Master do Xquads.' },
    { key: 'todd-brown', name: 'Todd Brown', role: 'The Marketer\'s Marketer — Big Ideas & Unique Mechanisms', emoji: '💡', cat: 'sugerido', dept: 'mkt-copy-funis',
      desc: 'Um dos especialistas do Copy Master (Xquads), focado em VSL e e-mail.',
      why: 'Cobertura que a casa não tinha: VSL e e-mail, via squad Copy Master do Xquads.' },

    /* ---------- TRÁFEGO — PLATAFORMAS ---------- */
    { key: 'depesh-mandalia', name: 'Depesh Mandalia', role: 'The BPM Method Creator — Facebook Scaling Architect', emoji: '📐', cat: 'sugerido', dept: 'mkt-trafego-plataformas',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em especialistas por plataforma de anúncio.',
      why: 'Cobertura que a casa não tinha: especialistas por plataforma de anúncio, via squad Traffic Masters do Xquads.' },
    { key: 'kasim-aslam', name: 'Kasim Aslam', role: 'Google Ads Authority — Solutions 8 Founder & \'You vs. Google\' Author', emoji: '🔍', cat: 'sugerido', dept: 'mkt-trafego-plataformas',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em especialistas por plataforma de anúncio.',
      why: 'Cobertura que a casa não tinha: especialistas por plataforma de anúncio, via squad Traffic Masters do Xquads.' },
    { key: 'molly-pittman', name: 'Molly Pittman', role: 'The Conversion Queen — Facebook Ads Strategist & Traffic System Builder', emoji: '👑', cat: 'sugerido', dept: 'mkt-trafego-plataformas',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em especialistas por plataforma de anúncio.',
      why: 'Cobertura que a casa não tinha: especialistas por plataforma de anúncio, via squad Traffic Masters do Xquads.' },
    { key: 'nicholas-kusmich', name: 'Nicholas Kusmich', role: 'Contextual Congruence Pioneer — High-ROI Facebook Strategist', emoji: '🎯', cat: 'sugerido', dept: 'mkt-trafego-plataformas',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em especialistas por plataforma de anúncio.',
      why: 'Cobertura que a casa não tinha: especialistas por plataforma de anúncio, via squad Traffic Masters do Xquads.' },
    { key: 'pedro-sobral-tm', name: 'Pedro Sobral', role: 'O Ninja Supremo do Tráfego — Gestor de Tráfego Pioneer', emoji: '🥷', cat: 'sugerido', dept: 'mkt-trafego-plataformas',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em especialistas por plataforma de anúncio.',
      why: 'Cobertura que a casa não tinha: especialistas por plataforma de anúncio, via squad Traffic Masters do Xquads.' },
    { key: 'ralph-burns', name: 'Ralph Burns', role: 'Performance Marketing Pioneer — Tier 11 & Perpetual Traffic', emoji: '🎙️', cat: 'sugerido', dept: 'mkt-trafego-plataformas',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em especialistas por plataforma de anúncio.',
      why: 'Cobertura que a casa não tinha: especialistas por plataforma de anúncio, via squad Traffic Masters do Xquads.' },
    { key: 'tom-breeze', name: 'Tom Breeze', role: 'The YouTube Ads Authority — ADUCATE Formula & Viewability Pioneer', emoji: '🎬', cat: 'sugerido', dept: 'mkt-trafego-plataformas',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em especialistas por plataforma de anúncio.',
      why: 'Cobertura que a casa não tinha: especialistas por plataforma de anúncio, via squad Traffic Masters do Xquads.' },
    { key: 'traffic-chief', name: 'Traffic Chief', role: 'Traffic Masters Orchestrator', emoji: '🎯', cat: 'sugerido', dept: 'mkt-trafego-plataformas',
      desc: 'Orquestrador(a) do Traffic Masters (Xquads): diagnostica a demanda e aciona o especialista certo dentro do squad.',
      why: 'Porta de entrada do squad Traffic Masters — diagnostica e delega para o especialista certo.' },

    /* ---------- TRÁFEGO — PERFORMANCE ---------- */
    { key: 'ad-midas', name: 'Ad Midas', role: 'Ad Creative Strategy & Production Specialist', emoji: '✨', cat: 'sugerido', dept: 'mkt-trafego-performance',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em mídia, criativo e performance de tráfego.',
      why: 'Cobertura que a casa não tinha: mídia, criativo e performance de tráfego, via squad Traffic Masters do Xquads.' },
    { key: 'ads-analyst', name: 'Ads Analyst', role: 'Ad Account Audit & Optimization Specialist', emoji: '🔎', cat: 'sugerido', dept: 'mkt-trafego-performance',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em mídia, criativo e performance de tráfego.',
      why: 'Cobertura que a casa não tinha: mídia, criativo e performance de tráfego, via squad Traffic Masters do Xquads.' },
    { key: 'creative-analyst', name: 'Creative Analyst', role: 'Ad Creative Performance Analysis Specialist', emoji: '🔬', cat: 'sugerido', dept: 'mkt-trafego-performance',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em mídia, criativo e performance de tráfego.',
      why: 'Cobertura que a casa não tinha: mídia, criativo e performance de tráfego, via squad Traffic Masters do Xquads.' },
    { key: 'fiscal', name: 'Fiscal', role: 'Ad Budget & Financial Management Specialist', emoji: '💰', cat: 'sugerido', dept: 'mkt-trafego-performance',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em mídia, criativo e performance de tráfego.',
      why: 'Cobertura que a casa não tinha: mídia, criativo e performance de tráfego, via squad Traffic Masters do Xquads.' },
    { key: 'media-buyer', name: 'Media Buyer', role: 'Cross-Platform Media Buying & Campaign Execution', emoji: '🖥️', cat: 'sugerido', dept: 'mkt-trafego-performance',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em mídia, criativo e performance de tráfego.',
      why: 'Cobertura que a casa não tinha: mídia, criativo e performance de tráfego, via squad Traffic Masters do Xquads.' },
    { key: 'performance-analyst', name: 'Performance Analyst', role: 'Campaign Data Analysis & Reporting Specialist', emoji: '📊', cat: 'sugerido', dept: 'mkt-trafego-performance',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em mídia, criativo e performance de tráfego.',
      why: 'Cobertura que a casa não tinha: mídia, criativo e performance de tráfego, via squad Traffic Masters do Xquads.' },
    { key: 'pixel-specialist', name: 'Pixel Specialist', role: 'Tracking, Pixels & Attribution Specialist', emoji: '🔌', cat: 'sugerido', dept: 'mkt-trafego-performance',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em mídia, criativo e performance de tráfego.',
      why: 'Cobertura que a casa não tinha: mídia, criativo e performance de tráfego, via squad Traffic Masters do Xquads.' },
    { key: 'scale-optimizer', name: 'Scale Optimizer', role: 'Campaign Scaling & Efficiency Specialist', emoji: '🚀', cat: 'sugerido', dept: 'mkt-trafego-performance',
      desc: 'Um dos especialistas do Traffic Masters (Xquads), focado em mídia, criativo e performance de tráfego.',
      why: 'Cobertura que a casa não tinha: mídia, criativo e performance de tráfego, via squad Traffic Masters do Xquads.' },

    /* ---------- STORYTELLING SQUAD ---------- */
    { key: 'blake-snyder', name: 'Blake Snyder', role: 'Save the Cat Beat Sheet Creator — Commercial Story Structure Master', emoji: '🎬', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em roteiro.',
      why: 'Cobertura que a casa não tinha: roteiro, via squad Storytelling Squad do Xquads.' },
    { key: 'dan-harmon', name: 'Dan Harmon', role: 'Story Circle Creator — TV Writing & Practical Narrative Structure', emoji: '🔄', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em estrutura mítica da narrativa.',
      why: 'Cobertura que a casa não tinha: estrutura mítica da narrativa, via squad Storytelling Squad do Xquads.' },
    { key: 'joseph-campbell', name: 'Joseph Campbell', role: 'Monomyth Creator — Comparative Mythology & The Hero\'s Journey', emoji: '🏛️', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em estrutura mítica da narrativa.',
      why: 'Cobertura que a casa não tinha: estrutura mítica da narrativa, via squad Storytelling Squad do Xquads.' },
    { key: 'keith-johnstone', name: 'Keith Johnstone', role: 'Impro & Theatresports Creator — Spontaneity, Status & Improvised Narrative', emoji: '🎭', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em persuasão e performance.',
      why: 'Cobertura que a casa não tinha: persuasão e performance, via squad Storytelling Squad do Xquads.' },
    { key: 'kindra-hall', name: 'Kindra Hall', role: 'Business Storytelling Strategist — 4 Stories Framework & Stories That Stick', emoji: '💎', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em narrativa pessoal.',
      why: 'Cobertura que a casa não tinha: narrativa pessoal, via squad Storytelling Squad do Xquads.' },
    { key: 'marshall-ganz', name: 'Marshall Ganz', role: 'Public Narrative Creator — Organizing, Leadership & Movement Storytelling', emoji: '✊', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em narrativa de movimentos sociais.',
      why: 'Cobertura que a casa não tinha: narrativa de movimentos sociais, via squad Storytelling Squad do Xquads.' },
    { key: 'matthew-dicks', name: 'Matthew Dicks', role: 'Storyworthy Methodology Creator — Personal Storytelling & The Moth Champion', emoji: '🎤', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em narrativa pessoal.',
      why: 'Cobertura que a casa não tinha: narrativa pessoal, via squad Storytelling Squad do Xquads.' },
    { key: 'nancy-duarte', name: 'Nancy Duarte', role: 'Presentation Storytelling Authority — Sparkline Creator & Visual Narrative Master', emoji: '📊', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em storytelling para negócios.',
      why: 'Cobertura que a casa não tinha: storytelling para negócios, via squad Storytelling Squad do Xquads.' },
    { key: 'oren-klaff-st', name: 'Oren Klaff', role: 'Pitch Anything Creator — Frame Control, Neurofinance & High-Stakes Persuasion', emoji: '🎲', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em persuasão e performance.',
      why: 'Cobertura que a casa não tinha: persuasão e performance, via squad Storytelling Squad do Xquads.' },
    { key: 'park-howell', name: 'Park Howell', role: 'ABT & Story Cycle Creator — Business Storytelling Strategist', emoji: '🎯', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em storytelling para negócios.',
      why: 'Cobertura que a casa não tinha: storytelling para negócios, via squad Storytelling Squad do Xquads.' },
    { key: 'shawn-coyne', name: 'Shawn Coyne', role: 'Story Grid Creator — Editorial Diagnostics & Genre-Prescriptive Story Craft', emoji: '📊', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Um dos especialistas do Storytelling Squad (Xquads), focado em roteiro.',
      why: 'Cobertura que a casa não tinha: roteiro, via squad Storytelling Squad do Xquads.' },
    { key: 'story-chief', name: 'Story Chief', role: 'Storytelling Squad Orchestrator — Narrative Intelligence Router', emoji: '📖', cat: 'sugerido', dept: 'mkt-storytelling',
      desc: 'Orquestrador(a) do Storytelling Squad (Xquads): diagnostica a demanda e aciona o especialista certo dentro do squad.',
      why: 'Porta de entrada do squad Storytelling Squad — diagnostica e delega para o especialista certo.' },

    /* ---------- HORMOZI — OFERTAS & AQUISIÇÃO ---------- */
    { key: 'hormozi-ads', name: 'Hormozi Ads', role: 'Paid Advertising Strategy — Hormozi Framework', emoji: '📢', cat: 'sugerido', dept: 'mkt-hormozi-growth',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em growth e aquisição.',
      why: 'Cobertura que a casa não tinha: growth e aquisição, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-chief', name: 'Hormozi Chief', role: 'Hormozi Squad Orchestrator', emoji: '🐝', cat: 'sugerido', dept: 'mkt-hormozi-growth',
      desc: 'Orquestrador(a) do Hormozi Squad (Xquads): diagnostica a demanda e aciona o especialista certo dentro do squad.',
      why: 'Porta de entrada do squad Hormozi Squad — diagnostica e delega para o especialista certo.' },
    { key: 'hormozi-closer', name: 'Hormozi Closer', role: 'CLOSER Framework & Sales Process Specialist', emoji: '🤝', cat: 'sugerido', dept: 'mkt-hormozi-growth',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em ofertas, leads, preço e fechamento.',
      why: 'Cobertura que a casa não tinha: ofertas, leads, preço e fechamento, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-content', name: 'Hormozi Content', role: 'Content Machine & Organic Strategy Specialist', emoji: '📱', cat: 'sugerido', dept: 'mkt-hormozi-growth',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em growth e aquisição.',
      why: 'Cobertura que a casa não tinha: growth e aquisição, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-hooks', name: 'Hormozi Hooks', role: 'Hook Creation & Attention Capture Specialist', emoji: '🪝', cat: 'sugerido', dept: 'mkt-hormozi-growth',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em growth e aquisição.',
      why: 'Cobertura que a casa não tinha: growth e aquisição, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-launch', name: 'Hormozi Launch', role: 'Launch Strategy & Market Entry Specialist', emoji: '🚀', cat: 'sugerido', dept: 'mkt-hormozi-growth',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em growth e aquisição.',
      why: 'Cobertura que a casa não tinha: growth e aquisição, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-leads', name: 'Hormozi Leads', role: '$100M Leads Specialist — Core 4 Lead Generation', emoji: '🧲', cat: 'sugerido', dept: 'mkt-hormozi-growth',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em ofertas, leads, preço e fechamento.',
      why: 'Cobertura que a casa não tinha: ofertas, leads, preço e fechamento, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-offers', name: 'Hormozi Offers', role: 'Grand Slam Offer Architect', emoji: '🎰', cat: 'sugerido', dept: 'mkt-hormozi-growth',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em ofertas, leads, preço e fechamento.',
      why: 'Cobertura que a casa não tinha: ofertas, leads, preço e fechamento, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-pricing', name: 'Hormozi Pricing', role: 'Value-Based Pricing Strategist', emoji: '💎', cat: 'sugerido', dept: 'mkt-hormozi-growth',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em ofertas, leads, preço e fechamento.',
      why: 'Cobertura que a casa não tinha: ofertas, leads, preço e fechamento, via squad Hormozi Squad do Xquads.' },

    /* ---------- HORMOZI — RETENÇÃO & ESCALA ---------- */
    { key: 'hormozi-advisor', name: 'Hormozi Advisor', role: 'Strategic Business Advisor — The Hormozi Voice', emoji: '🦁', cat: 'sugerido', dept: 'mkt-hormozi-scale',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em suporte e workshops.',
      why: 'Cobertura que a casa não tinha: suporte e workshops, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-audit', name: 'Hormozi Audit', role: 'Business Evaluation & Improvement Diagnostician', emoji: '🔍', cat: 'sugerido', dept: 'mkt-hormozi-scale',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em otimização e retenção.',
      why: 'Cobertura que a casa não tinha: otimização e retenção, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-copy', name: 'Hormozi Copy', role: 'Hormozi-Style Copywriting Specialist', emoji: '✍️', cat: 'sugerido', dept: 'mkt-hormozi-scale',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em suporte e workshops.',
      why: 'Cobertura que a casa não tinha: suporte e workshops, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-models', name: 'Hormozi Models', role: 'Business Model Selection & Design Specialist', emoji: '🏗️', cat: 'sugerido', dept: 'mkt-hormozi-scale',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em otimização e retenção.',
      why: 'Cobertura que a casa não tinha: otimização e retenção, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-retention', name: 'Hormozi Retention', role: 'Churn Reduction & Lifetime Value Maximization', emoji: '🔄', cat: 'sugerido', dept: 'mkt-hormozi-scale',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em otimização e retenção.',
      why: 'Cobertura que a casa não tinha: otimização e retenção, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-scale', name: 'Hormozi Scale', role: 'Business Scaling & Systems Specialist', emoji: '📈', cat: 'sugerido', dept: 'mkt-hormozi-scale',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em otimização e retenção.',
      why: 'Cobertura que a casa não tinha: otimização e retenção, via squad Hormozi Squad do Xquads.' },
    { key: 'hormozi-workshop', name: 'Hormozi Workshop', role: 'Workshop Design & Delivery Specialist', emoji: '🎓', cat: 'sugerido', dept: 'mkt-hormozi-scale',
      desc: 'Um dos especialistas do Hormozi Squad (Xquads), focado em suporte e workshops.',
      why: 'Cobertura que a casa não tinha: suporte e workshops, via squad Hormozi Squad do Xquads.' },

    /* ---------- DATA SQUAD ---------- */
    { key: 'avinash-kaushik', name: 'Avinash Kaushik', role: 'Digital Marketing Evangelist & Web Analytics Authority', emoji: '🔍', cat: 'sugerido', dept: 'mkt-dados',
      desc: 'Um dos especialistas do Data Squad (Xquads), focado em analytics e mensuração.',
      why: 'Cobertura que a casa não tinha: analytics e mensuração, via squad Data Squad do Xquads.' },
    { key: 'data-chief', name: 'Datum', role: 'Data Chief — Data-Driven Growth Operations Orchestrator', emoji: '📊', cat: 'sugerido', dept: 'mkt-dados',
      desc: 'Orquestrador(a) do Data Squad (Xquads): diagnostica a demanda e aciona o especialista certo dentro do squad.',
      why: 'Porta de entrada do squad Data Squad — diagnostica e delega para o especialista certo.' },
    { key: 'david-spinks', name: 'David Spinks', role: 'Community Strategy Pioneer & Community-Led Growth Expert', emoji: '🤝', cat: 'sugerido', dept: 'mkt-dados',
      desc: 'Um dos especialistas do Data Squad (Xquads), focado em comunidade e customer success.',
      why: 'Cobertura que a casa não tinha: comunidade e customer success, via squad Data Squad do Xquads.' },
    { key: 'nick-mehta', name: 'Nick Mehta', role: 'Customer Success Pioneer & Net Revenue Retention Evangelist', emoji: '💚', cat: 'sugerido', dept: 'mkt-dados',
      desc: 'Um dos especialistas do Data Squad (Xquads), focado em comunidade e customer success.',
      why: 'Cobertura que a casa não tinha: comunidade e customer success, via squad Data Squad do Xquads.' },
    { key: 'peter-fader', name: 'Peter Fader', role: 'Customer Lifetime Value Authority & Customer Centricity Pioneer', emoji: '💎', cat: 'sugerido', dept: 'mkt-dados',
      desc: 'Um dos especialistas do Data Squad (Xquads), focado em analytics de cliente (CLV).',
      why: 'Cobertura que a casa não tinha: analytics de cliente (CLV), via squad Data Squad do Xquads.' },
    { key: 'sean-ellis', name: 'Sean Ellis', role: 'Growth Hacking Pioneer & Product-Market Fit Expert', emoji: '🚀', cat: 'sugerido', dept: 'mkt-dados',
      desc: 'Um dos especialistas do Data Squad (Xquads), focado em growth e construção de audiência.',
      why: 'Cobertura que a casa não tinha: growth e construção de audiência, via squad Data Squad do Xquads.' },
    { key: 'wes-kao', name: 'Wes Kao', role: 'Cohort-Based Education & Audience Building Strategist', emoji: '🎓', cat: 'sugerido', dept: 'mkt-dados',
      desc: 'Um dos especialistas do Data Squad (Xquads), focado em growth e construção de audiência.',
      why: 'Cobertura que a casa não tinha: growth e construção de audiência, via squad Data Squad do Xquads.' },

    /* ---------- MOVEMENT SQUAD ---------- */
    { key: 'analista-de-impacto', name: 'Analista de Impacto', role: 'Impact Measurement & Movement Health Specialist', emoji: '📊', cat: 'sugerido', dept: 'mkt-movimento',
      desc: 'Um dos especialistas do Movement Squad (Xquads), focado em execução de movimentos.',
      why: 'Cobertura que a casa não tinha: execução de movimentos, via squad Movement Squad do Xquads.' },
    { key: 'estrategista-de-ciclo', name: 'Estrategista de Ciclo', role: 'Growth Cycle Strategy & Movement Momentum Specialist', emoji: '🔄', cat: 'sugerido', dept: 'mkt-movimento',
      desc: 'Um dos especialistas do Movement Squad (Xquads), focado em execução de movimentos.',
      why: 'Cobertura que a casa não tinha: execução de movimentos, via squad Movement Squad do Xquads.' },
    { key: 'fenomenologo', name: 'Fenomenologo', role: 'Phenomenological Analysis & Shared Experience Specialist', emoji: '🔮', cat: 'sugerido', dept: 'mkt-movimento',
      desc: 'Um dos especialistas do Movement Squad (Xquads), focado em estratégia de movimentos.',
      why: 'Cobertura que a casa não tinha: estratégia de movimentos, via squad Movement Squad do Xquads.' },
    { key: 'identitario', name: 'Identitario', role: 'Identity Architecture & Tribal Formation Specialist', emoji: '🛡️', cat: 'sugerido', dept: 'mkt-movimento',
      desc: 'Um dos especialistas do Movement Squad (Xquads), focado em estratégia de movimentos.',
      why: 'Cobertura que a casa não tinha: estratégia de movimentos, via squad Movement Squad do Xquads.' },
    { key: 'manifestador', name: 'Manifestador', role: 'Manifesto Creation & Narrative Propagation Specialist', emoji: '📜', cat: 'sugerido', dept: 'mkt-movimento',
      desc: 'Um dos especialistas do Movement Squad (Xquads), focado em execução de movimentos.',
      why: 'Cobertura que a casa não tinha: execução de movimentos, via squad Movement Squad do Xquads.' },
    { key: 'movement-architect', name: 'Movement Architect', role: 'Movement Architecture & Community Design Specialist', emoji: '🏗️', cat: 'sugerido', dept: 'mkt-movimento',
      desc: 'Um dos especialistas do Movement Squad (Xquads), focado em estratégia de movimentos.',
      why: 'Cobertura que a casa não tinha: estratégia de movimentos, via squad Movement Squad do Xquads.' },
    { key: 'movement-chief', name: 'Movement Chief', role: 'Movement Building Operations Orchestrator', emoji: '✊', cat: 'sugerido', dept: 'mkt-movimento',
      desc: 'Orquestrador(a) do Movement Squad (Xquads): diagnostica a demanda e aciona o especialista certo dentro do squad.',
      why: 'Porta de entrada do squad Movement Squad — diagnostica e delega para o especialista certo.' }
  ];

  /* ===========================================================
     ESTADO
     =========================================================== */
  let team = [];

  function defaults() {
    const base = BOSSES.map(b => Object.assign({}, b, { look: Object.assign({}, b.look) }));
    // o HQ nasce com o time inteiro em serviço
    for (const c of CATALOG) base.push(fromCatalog(c));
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
      skills: c.skills || null,
      stats: c.stats || null,
      missions: c.missions || null,
      look: AVATAR.makeLook(c.key, c.look)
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
        // salva antes dessa ala existir ainda não tem esses campos
        if (a.entrega === undefined) a.entrega = c.entrega || null;
        if (a.skills  === undefined) a.skills  = c.skills  || null;
        if (a.stats   === undefined) a.stats   = c.stats   || null;
        if (a.level   === undefined) a.level   = c.level   || null;
        if (a.missions === undefined) a.missions = c.missions || null;
      }
      const b = BOSSES.find(b => b.id === a.id);
      if (b && !a.sistema && b.sistema) a.sistema = b.sistema;
      // sem look o boneco não é desenhado: fica um funcionário invisível na
      // mesa. Reconstrói a partir da key, que é determinística — o mesmo
      // agente volta com a mesma cara de sempre.
      if (!a.look || !a.look.skin) {
        const base = (c && c.look) || (b && b.look) || {};
        a.look = AVATAR.makeLook(a.key || a.id, Object.assign({}, base));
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
      dept: data.dept || 'fiscal', slotId: null, status: 'trabalhando',
      boss: false, locked: false, custom: true,
      look: AVATAR.makeLook(key, data.look || {})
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
           get, all, isHired, count, fromCatalog };
})();
