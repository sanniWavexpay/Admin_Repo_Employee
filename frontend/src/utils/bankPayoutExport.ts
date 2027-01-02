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

export interface SalaryBreakdownRow {
  employeeCode: string;
  name: string;
  branchName: string;
  department: string;
  designation: string;
  monthlyGross: number;
  basisDays: number;
  presentDays: number;
  paidLeaveDays: number;
  halfDaysCount: number;
  lateMarksCount: number;
  missedOutCount: number;
  uninformedAbsentDays: number;
  sandwichDays: number;
  lopDays: number;
  paidDays: number;
  basicSalary: number;
  allowances: number;
  bonusAndOt: number;
  lopDeduction: number;
  pfDeduction: number;
  tdsDeduction: number;
  loanEmiDeduction: number;
  manualDeduction: number;
  netPayable: number;
  paymentStatus: string;
  bankStatus: 'READY' | 'MISSING BANK' | 'ZERO PAY';
}

/**
 * Generates and downloads a genuine .xlsx Bank Bulk NEFT/IMPS Upload Workbook
 * with Sheet 1 (Bank Bulk Payout — only Bank-Ready & Net > 0) and
 * Sheet 2 (Salary & Attendance Breakdown — complete HR/audit ledger with totals).
 */
export async function exportBankPayoutXlsx(params: {
  rows: BankPayoutRow[];
  breakdownRows?: SalaryBreakdownRow[];
  companyName?: string;
  cycleMonth: string;
}): Promise<{ includedCount: number; excludedCount: number }> {
  const { rows, breakdownRows = [], companyName = 'WorkSync Enterprise', cycleMonth } = params;
  const workbook = new ExcelJS.Workbook();
  workbook.creator = companyName;
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Bank Bulk Payout');

  // Filter Sheet 1 strictly to Bank-Ready & Net > 0 rows so NetBanking upload never fails
  const payableRows = rows.filter((r) => r.isBankReady && (Number(r.amount) || 0) > 0);
  const excludedCount = rows.length - payableRows.length;
  const totalAmount = payableRows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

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
  summaryCell.value = `Total Eligible (Sheet 1): ${payableRows.length}   |   Excluded (₹0 / Missing Bank — see Sheet 2): ${excludedCount}   |   Total Net Payout: ₹${totalAmount.toLocaleString('en-IN')}`;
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

  // Data Rows (only ready & > 0)
  payableRows.forEach((r, idx) => {
    const row = sheet.addRow([
      idx + 1,
      r.employeeCode,
      r.beneficiaryName,
      r.bankName,
      r.accountNumber || 'NOT LINKED',
      r.ifscCode || 'NOT LINKED',
      r.paymentMode,
      r.amount,
      r.narration,
      r.email || '',
      'READY',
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
    statusCell.font = { bold: true, color: { argb: 'FF065F46' } };
    statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
    statusCell.alignment = { horizontal: 'center', vertical: 'middle' };
  });

  // Sheet 1 Total Row
  const s1Total = sheet.addRow([
    '',
    '',
    'TOTAL PAYOUT',
    '',
    '',
    '',
    `${payableRows.length} Staff`,
    totalAmount,
    '',
    '',
    '',
  ]);
  s1Total.height = 24;
  s1Total.eachCell((cell, col) => {
    cell.font = { bold: true, size: 10, color: { argb: 'FF0F172A' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
    cell.border = { top: { style: 'medium', color: { argb: 'FF64748B' } } };
    if (col === 8) {
      cell.numFmt = '#,##0';
      cell.alignment = { horizontal: 'right', vertical: 'middle' };
    }
  });

  // Column widths
  const widths = [8, 16, 24, 22, 22, 15, 15, 18, 30, 26, 15];
  widths.forEach((w, idx) => {
    sheet.getColumn(idx + 1).width = w;
  });

  // ===== SHEET 2: SALARY & ATTENDANCE BREAKDOWN (Audit / HR View) =====
  if (breakdownRows.length > 0) {
    const s2 = workbook.addWorksheet('Salary & Attendance Breakdown');
    const bTotalGross = breakdownRows.reduce((s, r) => s + (r.monthlyGross || 0), 0);
    const bTotalLop = breakdownRows.reduce((s, r) => s + (r.lopDeduction || 0), 0);
    const bTotalDed = breakdownRows.reduce(
      (s, r) => s + (r.pfDeduction || 0) + (r.tdsDeduction || 0) + (r.loanEmiDeduction || 0) + (r.manualDeduction || 0),
      0
    );
    const bTotalNet = breakdownRows.reduce((s, r) => s + (r.netPayable || 0), 0);

    s2.mergeCells('A1:AA1');
    const s2Title = s2.getCell('A1');
    s2Title.value = `${companyName} — Complete Salary & Attendance Breakdown (${cycleMonth})`;
    s2Title.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
    s2Title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7C3AED' } };
    s2Title.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    s2.getRow(1).height = 28;

    s2.mergeCells('A2:AA2');
    const s2Summary = s2.getCell('A2');
    s2Summary.value = `Total Staff: ${breakdownRows.length}   |   Total Gross: ₹${bTotalGross.toLocaleString('en-IN')}   |   Total LOP Ded: ₹${bTotalLop.toLocaleString('en-IN')}   |   Statutory + EMI + Manual Ded: ₹${bTotalDed.toLocaleString('en-IN')}   |   Total Net Pay: ₹${bTotalNet.toLocaleString('en-IN')}`;
    s2Summary.font = { bold: true, size: 10, color: { argb: 'FF1E293B' } };
    s2Summary.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5F3FF' } };
    s2Summary.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    s2.getRow(2).height = 22;

    const s2Headers = [
      'Sr No',
      'Emp Code',
      'Employee Name',
      'Branch',
      'Department',
      'Designation',
      'Monthly Gross',
      'Basis Days',
      'Present Days',
      'Paid Leave',
      'Half Days',
      'Late Marks',
      'Missed Out',
      'Absent Days',
      'Sandwich Days',
      'LOP Days',
      'Paid Days',
      'Basic Earned',
      'HRA + Allow.',
      'Bonus / OT',
      'LOP Ded (-)',
      'PF (-)',
      'TDS (-)',
      'Loan EMI (-)',
      'Manual Ded (-)',
      'Final Net Pay',
      'Status / Bank',
    ];
    const h2 = s2.addRow(s2Headers);
    h2.height = 26;
    h2.eachCell((cell) => {
      cell.font = { bold: true, size: 9.5, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    });

    const sumCols = {
      gross: 0, present: 0, paidLeave: 0, half: 0, late: 0, missed: 0,
      absent: 0, sandwich: 0, lop: 0, paid: 0, basic: 0, allow: 0,
      bonus: 0, lopDed: 0, pf: 0, tds: 0, emi: 0, manualDed: 0, net: 0,
    };

    breakdownRows.forEach((b, idx) => {
      sumCols.gross += b.monthlyGross || 0;
      sumCols.present += b.presentDays || 0;
      sumCols.paidLeave += b.paidLeaveDays || 0;
      sumCols.half += b.halfDaysCount || 0;
      sumCols.late += b.lateMarksCount || 0;
      sumCols.missed += b.missedOutCount || 0;
      sumCols.absent += b.uninformedAbsentDays || 0;
      sumCols.sandwich += b.sandwichDays || 0;
      sumCols.lop += b.lopDays || 0;
      sumCols.paid += b.paidDays || 0;
      sumCols.basic += b.basicSalary || 0;
      sumCols.allow += b.allowances || 0;
      sumCols.bonus += b.bonusAndOt || 0;
      sumCols.lopDed += b.lopDeduction || 0;
      sumCols.pf += b.pfDeduction || 0;
      sumCols.tds += b.tdsDeduction || 0;
      sumCols.emi += b.loanEmiDeduction || 0;
      sumCols.manualDed += b.manualDeduction || 0;
      sumCols.net += b.netPayable || 0;

      const row = s2.addRow([
        idx + 1,
        b.employeeCode,
        b.name,
        b.branchName,
        b.department,
        b.designation,
        b.monthlyGross,
        b.basisDays,
        b.presentDays,
        b.paidLeaveDays,
        b.halfDaysCount,
        b.lateMarksCount,
        b.missedOutCount,
        b.uninformedAbsentDays,
        b.sandwichDays,
        b.lopDays,
        b.paidDays,
        b.basicSalary,
        b.allowances,
        b.bonusAndOt,
        b.lopDeduction,
        b.pfDeduction,
        b.tdsDeduction,
        b.loanEmiDeduction,
        b.manualDeduction,
        b.netPayable,
        `${b.paymentStatus} • ${b.bankStatus}`,
      ]);
      row.height = 20;

      const isException = b.netPayable <= 0 || b.paymentStatus === 'On Hold' || b.bankStatus === 'MISSING BANK';
      const moneyCols = [7, 18, 19, 20, 21, 22, 23, 24, 25, 26];
      row.eachCell((cell, col) => {
        cell.border = {
          bottom: { style: 'hair', color: { argb: 'FFE2E8F0' } },
          right: { style: 'hair', color: { argb: 'FFE2E8F0' } },
        };
        if (isException && col !== 27) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFBEB' } };
        }
        if (moneyCols.includes(col)) {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'right', vertical: 'middle' };
        } else if (col >= 8 && col <= 17) {
          cell.alignment = { horizontal: 'center', vertical: 'middle' };
        }
      });

      const netCell = row.getCell(26);
      netCell.font = { bold: true, color: { argb: b.netPayable > 0 ? 'FF065F46' : 'FF991B1B' } };

      const stCell = row.getCell(27);
      const isOk = b.bankStatus === 'READY' && b.paymentStatus !== 'On Hold' && b.netPayable > 0;
      stCell.font = { bold: true, size: 9, color: { argb: isOk ? 'FF065F46' : 'FF991B1B' } };
      stCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isOk ? 'FFD1FAE5' : 'FFFEE2E2' } };
      stCell.alignment = { horizontal: 'center', vertical: 'middle' };
    });

    const totalRow = s2.addRow([
      '',
      '',
      'TOTAL',
      '',
      '',
      `${breakdownRows.length} Staff`,
      sumCols.gross,
      '',
      sumCols.present,
      sumCols.paidLeave,
      sumCols.half,
      sumCols.late,
      sumCols.missed,
      sumCols.absent,
      sumCols.sandwich,
      sumCols.lop,
      sumCols.paid,
      sumCols.basic,
      sumCols.allow,
      sumCols.bonus,
      sumCols.lopDed,
      sumCols.pf,
      sumCols.tds,
      sumCols.emi,
      sumCols.manualDed,
      sumCols.net,
      '',
    ]);
    totalRow.height = 24;
    totalRow.eachCell((cell, col) => {
      cell.font = { bold: true, size: 9.5, color: { argb: 'FF0F172A' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
      cell.border = { top: { style: 'medium', color: { argb: 'FF64748B' } } };
      if ([7, 18, 19, 20, 21, 22, 23, 24, 25, 26].includes(col)) {
        cell.numFmt = '#,##0';
        cell.alignment = { horizontal: 'right', vertical: 'middle' };
      } else if (col >= 8 && col <= 17) {
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      }
    });

    const s2Widths = [6, 13, 22, 20, 17, 18, 14, 10, 11, 10, 9, 10, 10, 11, 12, 9, 9, 13, 12, 11, 12, 10, 10, 12, 13, 15, 24];
    s2Widths.forEach((w, idx) => {
      s2.getColumn(idx + 1).width = w;
    });
  }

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

  return { includedCount: payableRows.length, excludedCount };
}

