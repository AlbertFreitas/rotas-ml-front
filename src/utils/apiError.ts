import axios from 'axios';

const GENERIC_NETWORK_ERROR =
  'Não foi possível se conectar ao servidor. Verifique sua internet e tente novamente.';

export const getUserErrorMessage = (error: unknown, fallbackMessage: string): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return GENERIC_NETWORK_ERROR;
    }

    if (error.response.status === 401) {
      return 'Sua sessão expirou. Faça login novamente.';
    }

    const responseMessage = error.response.data?.message;
    if (typeof responseMessage === 'string' && responseMessage.trim()) {
      return responseMessage;
    }
  }

  return fallbackMessage;
};
