globalThis.predioDemo = (soPredio = false) => { // soPredio: só o prédio comercial, sem os negócios com construção própria
  const { hoje, areasDe, limpar } = Regras;
  let n = 0;
  const e = {
    versao: 1,
    predio: { nome: "Edifício Horizonte", frase: soPredio ? "Quatro empresas, um só endereço" : "Sete negócios, um só lugar", cor: "#ffcf7d", secretaria: "Lia" },
    equipe: [{ id: "p1", nome: "Marina", papel: "Direção e decisões" }, { id: "p2", nome: "Téo", papel: "Operação e entregas" }, { id: "p3", nome: "Assistente de IA", papel: "Textos, pesquisas e resumos" }],
    empresas: [], tarefas: [], registros: [],
  };
  const emp = (id, nome, cor, decoracao, resumo, aberta = true) => {
    const areas = areasDe(decoracao).map((a, i) => ({ ...a, id: id + "-a" + i }));
    e.empresas.push({ id, nome, cor, decoracao, resumo, aberta, areas, limites: "Exemplo fictício." });
  };
  const comum = (empresa, a, titulo, dias, quem, texto) => ({ id: "d" + ++n, empresa, area: a < 0 ? "" : empresa + "-a" + a, titulo, data: dias === null ? "" : hoje(dias), quem: quem ? "p" + quem : "", texto, criada: n, links: [] });
  const tarefa = (emp, a, t, dias, quem, situacao = "fazer", texto = "", repete = "") => e.tarefas.push({ ...comum(emp, a, t, dias, quem, texto), repete, situacao, feitaEm: situacao === "feita" ? Date.now() - n * 36e5 : 0 });
  const reg = (emp, a, t, dias, quem, passo = 0, texto = "", meta = false) => e.registros.push({ ...comum(emp, a, t, dias, quem, texto), passo, meta });

  emp("consult", "Alecrim Consultoria", "#60e9b2", "consultoria", "Ajuda pequenos negócios a organizar processos.");
  emp("nuvem", "Nuvem Azul Sistemas", "#49d9ff", "tecnologia", "Desenvolve um aplicativo de agendamento.");
  emp("cafe", "Café Serra Mansa", "#efbd70", "comercial", "Vende cafés especiais por assinatura.");
  emp("carga", "Ponte Verde Entregas", "#ecb5e7", "estoque", "Separa e entrega pedidos de lojas parceiras.");

  tarefa("consult", 1, "Entregar o mapa de processos", 2, 1, "fazendo", "Falta revisar a parte de compras com o cliente.");
  tarefa("consult", 3, "Emitir a cobrança do mês", 6, 2, "fazer", "", "mes");
  tarefa("consult", 2, "Preparar proposta para a padaria", 9, 3);
  reg("consult", 0, "Padaria do Bairro", 4, 1, 1, "Primeira reunião feita. Quer organizar o caixa.");
  reg("consult", 0, "Oficina Dois Irmãos", null, 2, 2, "Projeto concluído.");
  reg("consult", 2, "Proposta de acompanhamento mensal", 5, 1, 1);
  reg("consult", 4, "Atender também à distância?", 7, 1, 0, "Reduz deslocamento, mas exige um roteiro novo de reunião.");

  tarefa("nuvem", 1, "Corrigir aviso de horário duplicado", -1, 2, "fazer", "Acontece quando duas pessoas marcam juntas.");
  tarefa("nuvem", 0, "Desenhar a tela de confirmação", 3, 3, "fazendo");
  tarefa("nuvem", 3, "Escrever o texto da loja de aplicativos", 12, 3);
  reg("nuvem", 3, "Aplicativo no ar", 24, 1, 0, "Data combinada para liberar aos primeiros clientes.", true);
  reg("nuvem", 3, "Teste com dez usuários", 10, 2, 1);
  reg("nuvem", 1, "Botão some em telas pequenas", null, 2, 2);
  reg("nuvem", 4, "Cobrar por mês ou por uso?", 8, 1, 1);

  tarefa("cafe", 1, "Fotografar os novos pacotes", 1, 3, "fazendo");
  tarefa("cafe", 0, "Responder pedidos de degustação", 0, 2);
  tarefa("cafe", 3, "Fechar os números da semana", 5, 1, "fazer", "", "semana");
  tarefa("cafe", 1, "Aprovar o rótulo de inverno", -9, 1, "feita");
  reg("cafe", 0, "Cafeteria Esquina Nova", 3, 2, 1, "Pediu proposta para 20 kg por mês.");
  reg("cafe", 1, "Semana do café coado", 14, 3, 1);
  reg("cafe", 2, "Resposta para quem pede preço", null, 3, 0, "Olá! Temos assinatura mensal com três perfis de sabor. Quer que eu ajude a escolher o seu?");
  reg("cafe", 3, "Cem assinantes ativos", 40, 1, 1, "", true);

  tarefa("carga", 0, "Separar os pedidos da manhã", 0, 2, "fazendo");
  tarefa("carga", 1, "Repor caixas médias", 2, 2);
  tarefa("carga", 2, "Combinar rota da zona norte", 4, 1);
  reg("carga", 0, "Lote da Loja Girassol", 1, 2, 1);
  reg("carga", 1, "Comprar fita adesiva", -2, 2, 0, "Restam quatro rolos.");
  reg("carga", 3, "Alugar um segundo carro?", 11, 1, 0);

  emp("galpao", "Galpão Boa Carga", "#8fb4ff", "galpao", "Recebe, guarda e despacha mercadorias de outras empresas.");
  emp("clinica", "Clínica Sorriso Claro", "#7ee0d6", "consultorio", "Odontologia e estética no mesmo endereço.");
  emp("padaria", "Padaria Pão da Praça", "#ffb86b", "lanchonete", "Pão quente, café e encomendas de bolo.");

  tarefa("galpao", 0, "Receber a carga das 10h", 0, 2, "fazendo", "Doca 1.");
  tarefa("galpao", 1, "Conferir as notas de ontem", 1, 2, "fazendo");
  tarefa("galpao", 4, "Revisar a empilhadeira", -1, 2, "fazer", "", "trimestre");
  tarefa("galpao", 5, "Renovar o seguro do galpão", 12, 1, "fazer", "", "ano");
  reg("galpao", 2, "Pedido da Loja Girassol", 2, 2, 1);
  reg("galpao", 3, "Rota do litoral", 3, 2, 0, "Duas entregas no mesmo dia.");

  tarefa("clinica", 0, "Abrir a agenda do próximo mês", 4, 3, "fazendo", "", "mes");
  tarefa("clinica", 2, "Trocar o filtro do compressor", 6, 2);
  tarefa("clinica", 5, "Pagar o aluguel da sala", 8, 1, "fazer", "", "mes");
  reg("clinica", 4, "Comprar luvas e máscaras", 2, 2, 1);
  reg("clinica", 3, "Escolher a nova maca", 15, 1, 0);

  tarefa("padaria", 0, "Bolo de aniversário para 30 pessoas", 1, 2, "fazendo", "Retirada às 16h.");
  tarefa("padaria", 1, "Preparar a massa de amanhã", 0, 2, "fazendo");
  tarefa("padaria", 4, "Conferir a validade do estoque", 3, 2, "fazer", "", "semana");
  reg("padaria", 3, "Farinha para a semana", 2, 2, 1);
  reg("padaria", 5, "Fechamento do mês", 5, 1, 0);
  if (soPredio) e.empresas = Regras.andares(e);
  return limpar(e);
};
