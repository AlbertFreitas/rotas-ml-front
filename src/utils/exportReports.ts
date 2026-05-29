import type { MonthlyComparisonRow, RouteRecord, SummaryCards } from '../types/api';

type ExportContext = {
  periodLabel: string;
  periodSlug: string;
  generatedAt: Date;
};

type ReportPayload = {
  routes: RouteRecord[];
  summary: SummaryCards;
  monthlyComparison: MonthlyExportRow[];
  context: ExportContext;
};

export type MonthlyExportRow = {
  month: string;
  gross: number;
  considered: number;
  fuel: number;
  net: number;
  km: number;
  routes: number;
  completedRoutes: number;
  canceledRoutes: number;
};

const moneyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 2,
});

const decimalFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const integerFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 0,
});

const statusLabel = (value: string) => (value === 'CONCLUIDA' ? 'Concluída' : 'Cancelada');

const toNumber = (value: string | number) => Number(value || 0);

const formatDate = (value: string) => {
  const normalized = `${value}T00:00:00`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('pt-BR');
};

const formatCurrency = (value: number) => moneyFormatter.format(value || 0);
const formatDecimal = (value: number) => decimalFormatter.format(value || 0);
const formatInteger = (value: number) => integerFormatter.format(value || 0);

const formatKm = (value: number) => `${formatInteger(value)} km`;
const formatLiters = (value: number) => `${formatDecimal(value)} L`;
const formatPerKm = (value: number) => `${formatCurrency(value)}/km`;

const filenameDate = (date: Date) =>
  `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`;

// Evita CSV Injection quando o arquivo é aberto em softwares de planilha.
const sanitizeCsvCell = (value: string) => {
  const normalized = String(value ?? '');
  const trimmed = normalized.trimStart();

  if (trimmed.startsWith('=') || trimmed.startsWith('+') || trimmed.startsWith('-') || trimmed.startsWith('@')) {
    return `'${normalized}`;
  }

  return normalized;
};

const safeCell = (value: string) => {
  const sanitized = sanitizeCsvCell(value);

  if (sanitized.includes(';') || sanitized.includes('"') || sanitized.includes('\n')) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
};

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const buildRouteRows = (routes: RouteRecord[]) =>
  routes.map((route) => ({
    data: formatDate(route.route_date),
    rota: sanitizeCsvCell(route.route_name),
    status: sanitizeCsvCell(statusLabel(route.status)),
    bruto: formatCurrency(toNumber(route.gross_amount)),
    considerado: formatCurrency(toNumber(route.considered_amount)),
    km: formatKm(toNumber(route.km)),
    consumoKmL: `${formatDecimal(toNumber(route.consumption_km_l))} km/l`,
    valorLitro: formatCurrency(toNumber(route.fuel_price)),
    litros: formatLiters(toNumber(route.fuel_liters)),
    gasolina: formatCurrency(toNumber(route.fuel_cost)),
    liquido: formatCurrency(toNumber(route.net_amount)),
    lucroKm: formatPerKm(toNumber(route.profit_per_km)),
    custoKm: formatPerKm(toNumber(route.cost_per_km)),
    observacoes: sanitizeCsvCell(route.notes || '-'),
  }));

const buildSummaryRows = (summary: SummaryCards) => [
  ['Total bruto', formatCurrency(summary.totalGross)],
  ['Total considerado', formatCurrency(summary.totalConsidered)],
  ['Total líquido', formatCurrency(summary.totalNet)],
  ['Total gasto com gasolina', formatCurrency(summary.totalFuel)],
  ['Total km rodados', formatKm(summary.totalKm)],
  ['Total litros consumidos', formatLiters(summary.totalLiters)],
  ['Total de rotas', formatInteger(summary.totalRoutes)],
  ['Rotas concluídas', formatInteger(summary.completedRoutes)],
  ['Rotas canceladas', formatInteger(summary.canceledRoutes)],
  ['Média de lucro por rota', formatCurrency(summary.averageProfitPerRoute)],
  ['Lucro médio por km', formatPerKm(summary.averageProfitPerKm)],
  ['Custo médio por km', formatPerKm(summary.averageCostPerKm)],
];

const buildComparisonRows = (monthlyComparison: MonthlyComparisonRow[]) =>
  monthlyComparison.map((row) => ({
    mes: row.month,
    considerado: formatCurrency((row as MonthlyExportRow).considered || 0),
    bruto: formatCurrency(row.gross),
    gasolina: formatCurrency(row.fuel),
    liquido: formatCurrency(row.net),
    km: formatKm(row.km),
    rotas: formatInteger(row.routes),
    concluidas: formatInteger((row as MonthlyExportRow).completedRoutes || 0),
    canceladas: formatInteger((row as MonthlyExportRow).canceledRoutes || 0),
  }));

const buildCsvContent = ({ routes, summary, context }: Pick<ReportPayload, 'routes' | 'summary' | 'context'>) => {
  const routeRows = buildRouteRows(routes);
  const lines: string[] = [];

  lines.push('SobraRota - Relatório financeiro de rotas;');
  lines.push(`Período;${context.periodLabel}`);
  lines.push(`Gerado em;${context.generatedAt.toLocaleDateString('pt-BR')} ${context.generatedAt.toLocaleTimeString('pt-BR')}`);
  lines.push('');
  lines.push('Resumo financeiro;Valor');

  for (const [label, value] of buildSummaryRows(summary)) {
    lines.push(`${safeCell(label)};${safeCell(value)}`);
  }

  lines.push('');
  lines.push(
    [
      'Data',
      'Nome da rota',
      'Status',
      'Valor bruto',
      'Valor considerado',
      'Km rodados',
      'Consumo km/l',
      'Valor do litro da gasolina',
      'Litros gastos',
      'Gasto com gasolina',
      'Lucro líquido',
      'Lucro por km',
      'Custo por km',
      'Observações',
    ].join(';')
  );

  for (const row of routeRows) {
    lines.push(
      [
        row.data,
        row.rota,
        row.status,
        row.bruto,
        row.considerado,
        row.km,
        row.consumoKmL,
        row.valorLitro,
        row.litros,
        row.gasolina,
        row.liquido,
        row.lucroKm,
        row.custoKm,
        row.observacoes,
      ]
        .map((cell) => safeCell(cell))
        .join(';')
    );
  }

  return `\uFEFF${lines.join('\n')}`;
};

const buildFilename = (context: ExportContext, extension: 'csv' | 'pdf' | 'xlsx') =>
  `sobrarota-relatorio-${context.periodSlug}-${filenameDate(context.generatedAt)}.${extension}`;

export const exportToCSV = (payload: ReportPayload) => {
  const content = buildCsvContent(payload);
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, buildFilename(payload.context, 'csv'));
};

export const exportToPDF = async (payload: ReportPayload) => {
  const { routes, summary, context } = payload;
  const routeRows = buildRouteRows(routes);
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(30, 47, 125);
  doc.rect(0, 0, pageWidth, 74, 'F');
  doc.setFillColor(243, 215, 53);
  doc.rect(0, 74, pageWidth, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SobraRota', 40, 34);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text('Relatório financeiro de rotas', 40, 54);

  doc.setTextColor(16, 32, 66);
  doc.setFontSize(10);
  doc.text(`Período: ${context.periodLabel}`, 40, 92);
  doc.text(
    `Gerado em: ${context.generatedAt.toLocaleDateString('pt-BR')} ${context.generatedAt.toLocaleTimeString('pt-BR')}`,
    40,
    106
  );

  autoTable(doc, {
    startY: 118,
    head: [['Resumo financeiro', 'Valor']],
    body: buildSummaryRows(summary),
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 5,
      textColor: [16, 32, 66],
    },
    headStyles: {
      fillColor: [30, 47, 125],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 40, right: 40 },
  });

  const nextY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? 280;

  autoTable(doc, {
    startY: nextY + 16,
    head: [['Data', 'Rota', 'Status', 'Bruto', 'Considerado', 'Km', 'Gasolina', 'Líquido', 'Lucro/km']],
    body: routeRows.map((row) => [
      row.data,
      row.rota,
      row.status,
      row.bruto,
      row.considerado,
      row.km,
      row.gasolina,
      row.liquido,
      row.lucroKm,
    ]),
    theme: 'striped',
    styles: {
      font: 'helvetica',
      fontSize: 8.4,
      cellPadding: 4,
      textColor: [16, 32, 66],
    },
    headStyles: {
      fillColor: [30, 47, 125],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    margin: { left: 30, right: 30 },
    didParseCell: (hookData) => {
      if (hookData.section === 'body' && hookData.column.index === 7) {
        const text = String(hookData.cell.raw || '');
        if (!text.includes('-')) {
          hookData.cell.styles.textColor = [25, 118, 44];
        }
      }
    },
  });

  const totalPages = doc.getNumberOfPages();
  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);
    doc.setFontSize(9);
    doc.setTextColor(90, 101, 123);
    doc.text('SobraRota • Desenvolvido por Albert Freitas • freitasalbert4@gmail.com', 30, 583);
    doc.text(`Página ${page} de ${totalPages}`, pageWidth - 105, 583);
  }

  doc.save(buildFilename(context, 'pdf'));
};

export const exportToExcel = async (payload: ReportPayload) => {
  const { routes, summary, monthlyComparison, context } = payload;
  const XLSX = await import('xlsx');

  const workbook = XLSX.utils.book_new();

  const summaryRows = [
    ['SobraRota - Relatório financeiro de rotas', ''],
    ['Período', context.periodLabel],
    ['Gerado em', `${context.generatedAt.toLocaleDateString('pt-BR')} ${context.generatedAt.toLocaleTimeString('pt-BR')}`],
    [''],
    ['Métrica', 'Valor'],
    ...buildSummaryRows(summary),
  ];

  const routeRows = buildRouteRows(routes).map((row) => ({
    Data: row.data,
    'Nome da rota': row.rota,
    Status: row.status,
    'Valor bruto': row.bruto,
    'Valor considerado': row.considerado,
    'Km rodados': row.km,
    'Consumo km/l': row.consumoKmL,
    'Valor da gasolina': row.valorLitro,
    'Litros gastos': row.litros,
    'Gasto com gasolina': row.gasolina,
    'Lucro líquido': row.liquido,
    'Lucro por km': row.lucroKm,
    'Custo por km': row.custoKm,
    Observações: row.observacoes,
  }));

  const comparisonRows = buildComparisonRows(monthlyComparison).map((row) => ({
    'Mês/Ano': row.mes,
    'Total bruto': row.bruto,
    'Total considerado': row.considerado,
    Gasolina: row.gasolina,
    Líquido: row.liquido,
    Km: row.km,
    Rotas: row.rotas,
    'Rotas concluídas': row.concluidas,
    'Rotas canceladas': row.canceladas,
  }));

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
  const routesSheet = XLSX.utils.json_to_sheet(routeRows);
  const comparisonSheet = XLSX.utils.json_to_sheet(comparisonRows.length ? comparisonRows : [{ 'Mês/Ano': 'Sem dados para comparar' }]);

  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Resumo');
  XLSX.utils.book_append_sheet(workbook, routesSheet, 'Rotas');
  XLSX.utils.book_append_sheet(workbook, comparisonSheet, 'Comparativo Mensal');

  XLSX.writeFile(workbook, buildFilename(context, 'xlsx'));
};

export const buildPeriodContext = ({
  month,
  year,
  allPeriods,
}: {
  month?: number;
  year?: number;
  allPeriods?: boolean;
}): ExportContext => {
  const generatedAt = new Date();
  const monthNames = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
  ];

  if (allPeriods || !month || !year) {
    return {
      periodLabel: 'Todos os períodos',
      periodSlug: 'todos-os-periodos',
      generatedAt,
    };
  }

  const periodLabel = `${monthNames[month - 1][0].toUpperCase()}${monthNames[month - 1].slice(1)}/${year}`;
  const periodSlug = `${monthNames[month - 1].normalize('NFD').replace(/[\u0300-\u036f]/g, '')}-${year}`;

  return {
    periodLabel,
    periodSlug,
    generatedAt,
  };
};

export const buildMonthlyComparisonFromRoutes = (routes: RouteRecord[]): MonthlyExportRow[] => {
  const map = new Map<string, MonthlyExportRow>();

  for (const route of routes) {
    const date = new Date(`${route.route_date}T00:00:00`);
    const monthIndex = date.getMonth();
    const year = date.getFullYear();
    const monthNames = [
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
    const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    const label = `${monthNames[monthIndex]}/${year}`;

    if (!map.has(key)) {
      map.set(key, {
        month: label,
        gross: 0,
        considered: 0,
        fuel: 0,
        net: 0,
        km: 0,
        routes: 0,
        completedRoutes: 0,
        canceledRoutes: 0,
      });
    }

    const row = map.get(key)!;
    row.gross += toNumber(route.gross_amount);
    row.considered += toNumber(route.considered_amount);
    row.fuel += toNumber(route.fuel_cost);
    row.net += toNumber(route.net_amount);
    row.km += toNumber(route.km);
    row.routes += 1;
    if (route.status === 'CONCLUIDA') row.completedRoutes += 1;
    if (route.status === 'CANCELADA') row.canceledRoutes += 1;
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, value]) => value);
};
