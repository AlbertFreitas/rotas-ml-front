export type FeedbackMessage = {
  title: string;
  description?: string;
};

export const AUTH_MESSAGES = {
  googleLoading: {
    title: 'Conectando sua conta...',
  },
  googleSuccess: {
    title: 'Login realizado com sucesso.',
    description: 'Bem-vindo ao SobraRota.',
  },
  googleError: {
    title: 'Não foi possível fazer login.',
    description: 'Verifique sua conexão ou tente novamente em alguns instantes.',
  },
  demoLoading: {
    title: 'Preparando demonstração...',
  },
  demoSuccess: {
    title: 'Modo demonstração ativado.',
    description: 'Você está visualizando dados fictícios para testar o SobraRota.',
  },
  demoInfo: {
    title: 'Modo demonstração ativado.',
    description: 'Os dados exibidos são fictícios.',
  },
  logoutSuccess: {
    title: 'Você saiu da sua conta.',
    description: 'Até a próxima.',
  },
  sessionExpired: {
    title: 'Sua sessão expirou.',
    description: 'Faça login novamente para continuar.',
  },
} as const satisfies Record<string, FeedbackMessage>;

export const ROUTE_MESSAGES = {
  createLoading: {
    title: 'Salvando rota...',
  },
  createSuccess: {
    title: 'Rota cadastrada com sucesso.',
    description: 'Os cálculos financeiros foram atualizados.',
  },
  canceledSaved: {
    title: 'Rota cancelada salva.',
    description: 'O sistema considerou automaticamente 40% do valor bruto.',
  },
  createError: {
    title: 'Não foi possível cadastrar a rota.',
    description: 'Revise os dados informados e tente novamente.',
  },
  updateLoading: {
    title: 'Salvando alterações...',
  },
  updateSuccess: {
    title: 'Rota atualizada com sucesso.',
    description: 'Os valores financeiros foram recalculados.',
  },
  updateError: {
    title: 'Não foi possível atualizar a rota.',
    description: 'Tente novamente ou verifique os dados informados.',
  },
  routeNotFound: {
    title: 'Rota não encontrada.',
    description: 'Atualize a página e tente novamente.',
  },
  deleteLoading: {
    title: 'Excluindo...',
  },
  deleteSuccess: {
    title: 'Rota excluída com sucesso.',
    description: 'O dashboard e os relatórios foram atualizados.',
  },
  deleteError: {
    title: 'Não foi possível excluir a rota.',
    description: 'Tente novamente em alguns instantes.',
  },
  fieldRequired: {
    title: 'Preencha os campos obrigatórios.',
    description: 'Informe valor bruto, km rodados, consumo e valor da gasolina.',
  },
  grossInvalid: {
    title: 'Valor bruto inválido.',
    description: 'O valor da rota precisa ser maior que zero.',
  },
  kmInvalid: {
    title: 'Km rodados inválido.',
    description: 'A quilometragem precisa ser maior que zero.',
  },
  consumptionInvalid: {
    title: 'Consumo inválido.',
    description: 'O consumo do veículo precisa ser maior que zero.',
  },
  fuelInvalid: {
    title: 'Valor da gasolina inválido.',
    description: 'O valor do litro precisa ser maior que zero.',
  },
  notesTooLong: {
    title: 'Observação muito longa.',
    description: 'Use no máximo 500 caracteres.',
  },
  detailsError: {
    title: 'Não foi possível carregar os detalhes.',
    description: 'Tente novamente em alguns instantes.',
  },
} as const satisfies Record<string, FeedbackMessage>;

export const VEHICLE_MESSAGES = {
  saveLoading: {
    title: 'Salvando...',
  },
  saveSuccess: {
    title: 'Configuração salva.',
    description: 'Os dados do veículo serão usados nas próximas rotas.',
  },
  saveError: {
    title: 'Não foi possível salvar a configuração.',
    description: 'Verifique os dados do veículo e tente novamente.',
  },
  nameRequired: {
    title: 'Informe o nome do veículo.',
  },
  consumptionInvalid: {
    title: 'Consumo inválido.',
    description: 'O consumo médio precisa ser maior que zero.',
  },
  fuelInvalid: {
    title: 'Valor da gasolina inválido.',
    description: 'O valor do litro precisa ser maior que zero.',
  },
} as const satisfies Record<string, FeedbackMessage>;

export const FILTER_MESSAGES = {
  applied: {
    title: 'Filtros aplicados.',
    description: 'Mostrando as rotas conforme o período selecionado.',
  },
  cleared: {
    title: 'Filtros removidos.',
    description: 'Exibindo todas as rotas disponíveis.',
  },
  allPeriods: {
    title: 'Visualização geral ativada.',
    description: 'Exibindo todos os dados cadastrados no SobraRota.',
  },
} as const satisfies Record<string, FeedbackMessage>;

export const REPORT_MESSAGES = {
  emptyExport: {
    title: 'Nenhuma rota para exportar.',
    description: 'Cadastre uma rota ou altere os filtros antes de gerar o relatório.',
  },
  csvLoading: {
    title: 'Gerando CSV...',
  },
  csvSuccess: {
    title: 'CSV exportado com sucesso.',
    description: 'O arquivo foi baixado para o seu dispositivo.',
  },
  csvError: {
    title: 'Erro ao gerar CSV.',
    description: 'Tente novamente em alguns instantes.',
  },
  pdfLoading: {
    title: 'Gerando PDF...',
  },
  pdfSuccess: {
    title: 'PDF exportado com sucesso.',
    description: 'O relatório está pronto para impressão ou compartilhamento.',
  },
  pdfError: {
    title: 'Erro ao gerar PDF.',
    description: 'Não foi possível gerar o relatório agora.',
  },
  excelLoading: {
    title: 'Gerando Excel...',
  },
  excelSuccess: {
    title: 'Excel exportado com sucesso.',
    description: 'A planilha foi baixada com as abas de resumo, rotas e comparativo.',
  },
  excelError: {
    title: 'Erro ao gerar Excel.',
    description: 'Tente novamente em alguns instantes.',
  },
} as const satisfies Record<string, FeedbackMessage>;

export const SYSTEM_MESSAGES = {
  unknownError: {
    title: 'Não foi possível concluir a ação.',
    description: 'Tente novamente.',
  },
} as const satisfies Record<string, FeedbackMessage>;
