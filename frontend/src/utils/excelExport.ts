import ExcelJS from 'exceljs';
import { formatDateDDMMYY } from './validators';

export interface ExcelTimesheetRow {
  date: string;
  employeeName?: string;
  employeeCode?: string;
  branchName?: string;
  firstIn: string;
  lastOut: string;
  hours: string;
  lunchMinutes: number;
  quickExitMinutes: number;
  excessBreakMinutes?: number;
  status: string;
  terminal: string;
  regStatus?: string;
}

export interface ExcelTimesheetMeta {
  title: string;
  subtitle: string;
  fileName: string;
  summaryStats?: { label: string; value: string }[];
  includeEmployeeCols?: boolean;
}

const getStatusColors = (status: string): { fill: string; font: string } => {
  if (status === 'On Time' || status === 'Regularized') return { fill: 'FFDCFCE7', font: 'FF166534' };
  if (status === 'Late Mark') return { fill: 'FFFEF3C7', font: 'FF92400E' };
  if (status === 'Holiday Work') return { fill: 'FFEDE9FE', font: 'FF5B21B6' };
  if (status === 'Half Day' || status === 'Missed Out' || status === 'Absent') {
    return { fill: 'FFFEE2E2', font: 'FF991B1B' };
  }
  return { fill: 'FFF1F5F9', font: 'FF334155' };
};

const THIN_BORDER: Partial<ExcelJS.Borders> = {
  top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
};

/**
 * Generate and download a genuine Microsoft Excel (.xlsx) workbook using ExcelJS
 * with zero Excel format-mismatch warnings, corporate banner, KPI strip, zebra rows, and status pills.
 */
export const exportTimesheetExcel = async (
  rows: ExcelTimesheetRow[],
  meta: ExcelTimesheetMeta
): Promise<void> => {
  const showEmp = Boolean(meta.includeEmployeeCols);
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'WorkSync Enterprise HRMS';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Attendance Timesheet', {
    views: [{ state: 'frozen', ySplit: meta.summaryStats?.length ? 6 : 4 }],
  });

  const colDefs = showEmp
    ? [
        { label: 'Employee Code', width: 16 },
        { label: 'Employee Name', width: 24 },
        { label: 'Branch', width: 24 },
        { label: 'Date', width: 14 },
        { label: 'First In', width: 13 },
        { label: 'Last Out', width: 18 },
        { label: 'Net Work Hours', width: 16 },
        { label: 'Lunch (m)', width: 12 },
        { label: 'Quick/Courier (m)', width: 17 },
        { label: 'Excess Break (m)', width: 16 },
        { label: 'Attendance Status', width: 18 },
        { label: 'Device / Terminal', width: 20 },
        { label: 'Regularization', width: 15 },
      ]
    : [
        { label: 'Date', width: 15 },
        { label: 'First In', width: 14 },
        { label: 'Last Out', width: 19 },
        { label: 'Net Work Hours', width: 17 },
        { label: 'Lunch (m)', width: 12 },
        { label: 'Quick/Courier (m)', width: 17 },
        { label: 'Excess Break (m)', width: 16 },
        { label: 'Attendance Status', width: 19 },
        { label: 'Device / Terminal', width: 22 },
        { label: 'Regularization', width: 16 },
      ];

  sheet.columns = colDefs.map((c) => ({ width: c.width }));
  const totalCols = colDefs.length;

  // Row 1: Corporate Banner
  const titleRow = sheet.addRow([meta.title]);
  titleRow.height = 30;
  sheet.mergeCells(1, 1, 1, totalCols);
  titleRow.getCell(1).font = { name: 'Calibri', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
  titleRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
  titleRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

  // Row 2: Subtitle Metadata
  const subRow = sheet.addRow([meta.subtitle]);
  subRow.height = 22;
  sheet.mergeCells(2, 1, 2, totalCols);
  subRow.getCell(1).font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF312E81' } };
  subRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF2FF' } };
  subRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

  // Row 3: Spacer
  sheet.addRow([]).height = 8;

  // Optional KPI Summary Strip
  if (meta.summaryStats && meta.summaryStats.length > 0) {
    const kpiCells: string[] = [];
    for (const s of meta.summaryStats.slice(0, Math.floor(totalCols / 2))) {
      kpiCells.push(s.label, s.value);
    }
    const kpiRow = sheet.addRow(kpiCells);
    kpiRow.height = 24;
    kpiCells.forEach((_, idx) => {
      const cell = kpiRow.getCell(idx + 1);
      const isValue = idx % 2 === 1;
      cell.font = {
        name: 'Calibri',
        size: isValue ? 11 : 9.5,
        bold: true,
        color: { argb: isValue ? 'FF4F46E5' : 'FF475569' },
      };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: isValue ? 'FFFFFFFF' : 'FFF1F5F9' },
      };
      cell.alignment = { vertical: 'middle', horizontal: isValue ? 'center' : 'right' };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    });
    sheet.addRow([]).height = 8;
  }

  // Table Header Row
  const headerRow = sheet.addRow(colDefs.map((c) => c.label));
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      bottom: { style: 'medium', color: { argb: 'FF4F46E5' } },
      right: { style: 'thin', color: { argb: 'FF334155' } },
    };
  });

  // Data Rows
  const statusColIndex = showEmp ? 11 : 8;
  rows.forEach((r, idx) => {
    const baseValues = [
      r.date,
      r.firstIn,
      r.lastOut,
      r.hours,
      Number(r.lunchMinutes || 0),
      Number(r.quickExitMinutes || 0),
      Number(r.excessBreakMinutes || 0),
      r.status,
      r.terminal,
      r.regStatus || 'None',
    ];
    const values = showEmp
      ? [r.employeeCode || '--', r.employeeName || '--', r.branchName || '--',...baseValues]
      : baseValues;

    const dataRow = sheet.addRow(values);
    dataRow.height = 22;
    const zebraFill = idx % 2 === 0 ? 'FFFFFFFF' : 'FFF8FAFC';

    dataRow.eachCell((cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF1E293B' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraFill } };
      cell.border = THIN_BORDER;

      const isLeftText = showEmp
        ? colNumber === 2 || colNumber === 3 || colNumber === 12
        : colNumber === 9;
      cell.alignment = {
        vertical: 'middle',
        horizontal: isLeftText ? 'left' : 'center',
        indent: isLeftText ? 1 : 0,
      };

      if (colNumber === statusColIndex) {
        const sc = getStatusColors(r.status);
        cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: sc.font } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: sc.fill } };
      }
    });
  });

  // Totals Footer Row
  const totalLunch = rows.reduce((acc, r) => acc + Number(r.lunchMinutes || 0), 0);
  const totalQuick = rows.reduce((acc, r) => acc + Number(r.quickExitMinutes || 0), 0);
  const totalExcess = rows.reduce((acc, r) => acc + Number(r.excessBreakMinutes || 0), 0);

  const footerValues = new Array(totalCols).fill('');
  footerValues[0] = `TOTAL (${rows.length} Days Logged)`;
  const lunchColIdx = showEmp ? 8 : 5;
  footerValues[lunchColIdx - 1] = totalLunch;
  footerValues[lunchColIdx] = totalQuick;
  footerValues[lunchColIdx + 1] = totalExcess;
  footerValues[lunchColIdx + 2] = `Generated ${formatDateDDMMYY(new Date())}`;

  const footerRow = sheet.addRow(footerValues);
  footerRow.height = 24;
  const footerRowNum = footerRow.number;
  sheet.mergeCells(footerRowNum, 1, footerRowNum, lunchColIdx - 1);
  sheet.mergeCells(footerRowNum, lunchColIdx + 3, footerRowNum, totalCols);

  footerRow.eachCell((cell, colNumber) => {
    const isNum = colNumber >= lunchColIdx && colNumber <= lunchColIdx + 2;
    cell.font = {
      name: 'Calibri',
      size: 10.5,
      bold: true,
      color: { argb: isNum ? 'FF4F46E5' : 'FF0F172A' },
    };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
    cell.alignment = { vertical: 'middle', horizontal: isNum ? 'center' : 'left', indent: isNum ? 0 : 1 };
    cell.border = { top: { style: 'medium', color: { argb: 'FF94A3B8' } } };
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const cleanName = meta.fileName.replace(/\.(xlsx|xls)$/i, '');
  link.download = `${cleanName}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Download plain UTF-8 CSV file for payroll / spreadsheet import.
 */
export const exportTimesheetCSV = (rows: ExcelTimesheetRow[], fileName: string, includeEmployeeCols = false): void => {
  const headers = includeEmployeeCols
    ? ['Employee Code', 'Employee Name', 'Branch', 'Date', 'First In', 'Last Out', 'Net Work Hours', 'Lunch (m)', 'Quick/Courier (m)', 'Excess Break (m)', 'Status', 'Device', 'Regularization']
    : ['Date', 'First In', 'Last Out', 'Net Work Hours', 'Lunch (m)', 'Quick/Courier (m)', 'Excess Break (m)', 'Status', 'Device', 'Regularization'];

  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    headers.map(esc).join(','),
   ...rows.map((r) => {
      const base = [r.date, r.firstIn, r.lastOut, r.hours, r.lunchMinutes, r.quickExitMinutes, r.excessBreakMinutes ?? 0, r.status, r.terminal, r.regStatus || 'None'];
      const full = includeEmployeeCols ? [r.employeeCode || '', r.employeeName || '', r.branchName || '',...base] : base;
      return full.map(esc).join(',');
    }),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
