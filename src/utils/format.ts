import dayjs from 'dayjs';

export const formatCurrency = (value: number): string =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

export const formatNumber = (value: number, fractionDigits = 2): string =>
  new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value || 0);

export const formatKm = (value: number): string => `${formatNumber(value, 0)} km`;

export const formatLiters = (value: number): string => `${formatNumber(value)} L`;

export const formatCurrencyPerKm = (value: number): string => `${formatCurrency(value)}/km`;

export const formatShortDate = (date: string): string => dayjs(date).format('DD/MM/YY');

export const formatDateBR = (date: string): string => dayjs(date).format('DD/MM/YYYY');

export const formatDateTimeBR = (date: string): string => dayjs(date).format('DD/MM/YYYY [às] HH:mm');

export const isoDate = (date = new Date()): string => dayjs(date).format('YYYY-MM-DD');

export const ptMonthLabel = (month: number): string => {
  const labels = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];

  return labels[month - 1] ?? '';
};
