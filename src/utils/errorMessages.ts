import axios from 'axios';
import type { FeedbackMessage } from '../constants/feedbackMessages';

const statusMessages: Record<number, FeedbackMessage> = {
  400: {
    title: 'Verifique os dados enviados.',
  },
  401: {
    title: 'Sua sessão expirou.',
    description: 'Faça login novamente.',
  },
  403: {
    title: 'Você não tem permissão para realizar esta ação.',
  },
  404: {
    title: 'Registro não encontrado.',
  },
  409: {
    title: 'Já existe um registro com essas informações.',
  },
  422: {
    title: 'Alguns dados informados são inválidos.',
  },
  429: {
    title: 'Muitas tentativas.',
    description: 'Aguarde alguns minutos e tente novamente.',
  },
  500: {
    title: 'Erro interno.',
    description: 'Tente novamente mais tarde.',
  },
};

const networkMessage: FeedbackMessage = {
  title: 'Não foi possível conectar ao servidor.',
};

const unknownMessage: FeedbackMessage = {
  title: 'Não foi possível concluir a ação.',
  description: 'Tente novamente.',
};

export const getFriendlyErrorMessage = (
  error: unknown,
  fallback?: FeedbackMessage
): FeedbackMessage => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return fallback ?? networkMessage;
    }

    const byStatus = statusMessages[error.response.status];
    if (byStatus) {
      return byStatus;
    }
  }

  return fallback ?? unknownMessage;
};
