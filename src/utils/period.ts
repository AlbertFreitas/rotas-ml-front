export const monthOptions = [
  { value: 1, label: 'Janeiro' },
  { value: 2, label: 'Fevereiro' },
  { value: 3, label: 'Março' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Maio' },
  { value: 6, label: 'Junho' },
  { value: 7, label: 'Julho' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Setembro' },
  { value: 10, label: 'Outubro' },
  { value: 11, label: 'Novembro' },
  { value: 12, label: 'Dezembro' },
];

export const yearOptions = [2024, 2025, 2026, 2027, 2028, 2029];

export const periodLabel = (month?: number | null, year?: number | null) => {
  if (!month || !year) return 'Todos os períodos';
  const selected = monthOptions.find((item) => item.value === month);
  return `${selected?.label ?? month}/${year}`;
};
