import ExcelJS from 'exceljs';

export interface BankPayoutRow {
  srNo: number;
  employeeCode: string;
  beneficiaryName: string;
  email?: string;
  department?: string;
  branchName?: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  paymentMode: string;
  amount: number;
  narration: string;
  cycleMonth: string;
  isBankReady: boolean;
}

/**
 * Generates and downloads a genuine .xlsx Bank Bulk NEFT/IMPS Upload Workbook.
 */
export async function exportBankPayoutXlsx(params: {
  rows: BankPayoutRow[];
  companyName?: string;
  cycleMonth: string;
}): Promise<void> {
  const { rows, companyName = 'WorkSync Enterprise', cycleMonth } = params;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = companyName;
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Bank Bulk Payout');

  const totalAmount = rows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const readyCount = rows.filter((r) => r.isBankReady).length;
  const missingCount = rows.length - readyCount;

  // Title Row
  sheet.mergeCells('A1:K1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = `${companyName} — Bank Bulk Salary Payout Sheet (${cycleMonth})`;
  titleCell.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(1).height = 28;

  // Summary Row
  sheet.mergeCells('A2:K2');
  const summaryCell = sheet.getCell('A2');
  summaryCell.value = `Total Employees: ${rows.length}   |   Bank Ready: ${readyCount}   |   Missing Bank/IFSC: ${missingCount}   |   Total Net Payout: ₹${totalAmount.toLocaleString('en-IN')}`;
  summaryCell.font = { bold: true, size: 10, color: { argb: 'FF1E293B' } };
  summaryCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
  summaryCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(2).height = 22;

  // Header Row
  const headers = [
    'Sr No',
    'Employee Code',
    'Beneficiary Name',
    'Bank Name',
    'Account Number',
    'IFSC Code',
    'Payment Mode',
    'Net Amount (INR)',
    'Narration / Remark',
    'Email',
    'Bank Status',
  ];
  const headerRow = sheet.addRow(headers);
  headerRow.height = 24;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, size: 10, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    };
  });

  // Data Rows
  for (const r of rows) {
    const row = sheet.addRow([
      r.srNo,
      r.employeeCode,
      r.beneficiaryName,
      r.bankName,
      r.accountNumber || 'NOT LINKED',
      r.ifscCode || 'NOT LINKED',
      r.paymentMode,
      r.amount,
      r.narration,
      r.email || '',
      r.isBankReady ? 'READY' : 'MISSING BANK',
    ]);
    row.height = 20;

    // Format Account Number as text so Excel never turns long numbers into scientific notation
    const accCell = row.getCell(5);
    accCell.numFmt = '@';

    // Format Amount as INR currency
    const amtCell = row.getCell(8);
    amtCell.numFmt = '#,##0';
    amtCell.alignment = { horizontal: 'right', vertical: 'middle' };

    const statusCell = row.getCell(11);
    statusCell.font = {
      bold: true,
      color: { argb: r.isBankReady ? 'FF065F46' : 'FF991B1B' },
    };
    statusCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: r.isBankReady ? 'FFD1FAE5' : 'FFFEE2E2' },
    };
    statusCell.alignment = { horizontal: 'center', vertical: 'middle' };
  }

  // Column widths
  const widths = [8, 16, 24, 22, 22, 15, 15, 18, 30, 26, 15];
  widths.forEach((w, idx) => {
    sheet.getColumn(idx + 1).width = w;
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeMonth = cycleMonth.replace(/\s+/g, '_');
  a.href = url;
  a.download = `Bank_Bulk_Payout_${safeMonth}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

