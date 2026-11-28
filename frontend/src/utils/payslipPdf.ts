export interface CompanyBranding {
  companyName?: string;
  companyTagline?: string;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
  companyGstin?: string;
  companyPan?: string;
  signatoryName?: string;
  signatoryTitle?: string;
  logoUrl?: string;
  accentColor?: string;
  footerNote?: string;
}

export interface PayslipEmployeeInfo {
  name: string;
  employeeCode?: string;
  designation?: string;
  department?: string;
  branchName?: string;
  bankName?: string;
  accountMasked?: string;
  ifscCode?: string;
  panNumber?: string;
  uanNumber?: string;
  pfNumber?: string;
}

export interface OfficialPayslipPayload {
  cycleMonth: string;
  disbursedOn: string;
  neftRef: string;
  basicSalary: number;
  hraAllowance: number;
  specialAllowance: number;
  overtimePay?: number;
  manualBonus?: number;
  pfDeduction: number;
  tdsDeduction: number;
  loanEmiDeduction: number;
  manualDeduction?: number;
  lopDays?: number;
  paidDays?: number;
  basisDays?: number;
  lopDeduction?: number;
  reconciliationNote?: string;
  netPayable: number;
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one ? `${TENS[ten]}-${ONES[one]}` : TENS[ten];
}

function threeDigitsToWords(n: number): string {
  const hundred = Math.floor(n / 100);
  const rest = n % 100;
  if (hundred && rest) return `${ONES[hundred]} Hundred ${twoDigitsToWords(rest)}`;
  if (hundred) return `${ONES[hundred]} Hundred`;
  return twoDigitsToWords(rest);
}

/**
 * Converts a numeric INR amount into Indian numbering system words.
 */
export function numberToIndianWords(amount: number): string {
  const rounded = Math.round(Math.max(0, Number(amount) || 0));
  if (rounded === 0) return 'Rupees Zero Only';

  let remaining = rounded;
  const parts: string[] = [];

  const crore = Math.floor(remaining / 10000000);
  remaining %= 10000000;
  if (crore > 0) parts.push(`${threeDigitsToWords(crore)} Crore`);

  const lakh = Math.floor(remaining / 100000);
  remaining %= 100000;
  if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);

  const thousand = Math.floor(remaining / 1000);
  remaining %= 1000;
  if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);

  if (remaining > 0) parts.push(threeDigitsToWords(remaining));

  return `Rupees ${parts.join(' ')} Only`;
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
   .replace(/&/g, '&amp;')
   .replace(/</g, '&lt;')
   .replace(/>/g, '&gt;')
   .replace(/"/g, '&quot;')
   .replace(/'/g, '&#39;');
}

function formatInr(amount: number): string {
  return `₹${Math.round(Number(amount) || 0).toLocaleString('en-IN')}`;
}

function sanitizeHexColor(color?: string): string {
  if (color && /^#[0-9a-fA-F]{6}$/.test(color.trim())) {
    return color.trim();
  }
  return '#6366f1';
}

/**
 * Opens a print-ready A4 official company letterhead payslip window (Save as PDF / Print).
 * Returns false if popup was blocked by the browser.
 */
export function openOfficialPayslipPrint(
  slip: OfficialPayslipPayload,
  employee: PayslipEmployeeInfo,
  branding?: CompanyBranding
): boolean {
  const win = window.open('', '_blank', 'width=980,height=1120');
  if (!win) return false;

  const accent = sanitizeHexColor(branding?.accentColor);
  const companyName = branding?.companyName?.trim() || 'WorkSync Enterprise Solutions Pvt. Ltd.';
  const companyTagline = branding?.companyTagline?.trim() || 'Enterprise Workforce & Payroll Management';
  const companyAddress = branding?.companyAddress?.trim() || 'Registered Corporate Office';
  const companyPhone = branding?.companyPhone?.trim() || '';
  const companyEmail = branding?.companyEmail?.trim() || '';
  const companyGstin = branding?.companyGstin?.trim() || '';
  const companyPan = branding?.companyPan?.trim() || '';
  const signatoryName = branding?.signatoryName?.trim() || 'Authorized Signatory';
  const signatoryTitle = branding?.signatoryTitle?.trim() || 'Head of Human Resources & Payroll';
  const footerNote =
    branding?.footerNote?.trim() ||
    'This is a computer-generated official salary payslip and does not require a physical signature.';
  const logoUrl = branding?.logoUrl?.trim() || '';

  const initials = companyName
   .split(/\s+/)
   .filter(Boolean)
   .slice(0, 2)
   .map((w) => w[0]?.toUpperCase() || '')
   .join('') || 'WS';

  const overtimePay = Number(slip.overtimePay) || 0;
  const manualBonus = Number(slip.manualBonus) || 0;
  const manualDeduction = Number(slip.manualDeduction) || 0;
  const paidDays = slip.paidDays;
  const basisDays = slip.basisDays;
  const lopDays = Number(slip.lopDays || 0);
  const lopDeduction = Number(slip.lopDeduction || 0);

  const grossEarnings =
    (Number(slip.basicSalary) || 0) +
    (Number(slip.hraAllowance) || 0) +
    (Number(slip.specialAllowance) || 0) +
    overtimePay +
    manualBonus;
  const totalDeductions =
    (Number(slip.pfDeduction) || 0) +
    (Number(slip.tdsDeduction) || 0) +
    (Number(slip.loanEmiDeduction) || 0) +
    manualDeduction;
  const netWords = numberToIndianWords(slip.netPayable);

  const contactBits = [companyPhone, companyEmail].filter(Boolean).map(escapeHtml).join(' &bull; ');
  const taxBits = [
    companyGstin ? `GSTIN: ${escapeHtml(companyGstin)}` : '',
    companyPan ? `Company PAN: ${escapeHtml(companyPan)}` : '',
  ]
   .filter(Boolean)
   .join(' &nbsp;|&nbsp; ');

  const logoMarkup = logoUrl
    ? `<img src="${escapeHtml(logoUrl)}" alt="${escapeHtml(companyName)} Logo" class="company-logo" />`
    : `<div class="company-monogram">${escapeHtml(initials)}</div>`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Payslip - ${escapeHtml(employee.name)} - ${escapeHtml(slip.cycleMonth)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #0f172a;
      background: #f1f5f9;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
   .toolbar {
      max-width: 820px;
      margin: 0 auto 16px auto;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
   .btn {
      border: 0;
      border-radius: 8px;
      padding: 10px 18px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
   .btn-primary { background: ${accent}; color: #ffffff; }
   .btn-secondary { background: #e2e8f0; color: #1e293b; }
   .sheet {
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-top: 6px solid ${accent};
      border-radius: 6px;
      padding: 28px 32px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
    }
   .letterhead {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      padding-bottom: 18px;
      border-bottom: 2px solid ${accent};
    }
   .brand-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }
   .company-logo {
      max-height: 64px;
      max-width: 150px;
      object-fit: contain;
    }
   .company-monogram {
      width: 56px;
      height: 56px;
      border-radius: 10px;
      background: ${accent};
      color: #ffffff;
      font-size: 20px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      letter-spacing: 0.5px;
      flex-shrink: 0;
    }
   .company-name {
      margin: 0;
      font-size: 20px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.2px;
    }
   .company-tagline {
      margin: 2px 0 6px 0;
      font-size: 12px;
      font-weight: 600;
      color: ${accent};
      text-transform: uppercase;
      letter-spacing: 0.6px;
    }
   .company-meta {
      font-size: 11.5px;
      color: #475569;
      line-height: 1.45;
    }
   .slip-badge-box {
      text-align: right;
      flex-shrink: 0;
    }
   .slip-badge {
      display: inline-block;
      background: ${accent};
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 8px;
    }
   .slip-month {
      font-size: 16px;
      font-weight: 800;
      color: #0f172a;
    }
   .slip-ref {
      font-size: 11.5px;
      color: #475569;
      margin-top: 3px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
   .section-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #475569;
      margin: 18px 0 8px 0;
    }
   .emp-grid {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #cbd5e1;
      font-size: 12px;
    }
   .emp-grid td {
      border: 1px solid #e2e8f0;
      padding: 7px 10px;
      vertical-align: top;
    }
   .emp-label {
      color: #64748b;
      font-size: 10.5px;
      text-transform: uppercase;
      letter-spacing: 0.4px;
      display: block;
      margin-bottom: 2px;
    }
   .emp-val {
      font-weight: 600;
      color: #0f172a;
    }
   .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
   .pay-columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 16px;
    }
   .pay-table {
      width: 100%;
      border-collapse: collapse;
      border: 1px solid #cbd5e1;
      font-size: 12.5px;
    }
   .pay-table th {
      text-align: left;
      padding: 8px 12px;
      font-size: 11.5px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid #cbd5e1;
    }
   .pay-table th.earn-head { background: #ecfdf5; color: #065f46; }
   .pay-table th.ded-head { background: #fef2f2; color: #991b1b; }
   .pay-table th.amt-col,.pay-table td.amt-col { text-align: right; }
   .pay-table td {
      padding: 8px 12px;
      border-bottom: 1px solid #f1f5f9;
    }
   .pay-table tr.total-row td {
      background: #f8fafc;
      border-top: 1px solid #cbd5e1;
      border-bottom: 0;
      font-weight: 800;
    }
   .net-box {
      margin-top: 18px;
      padding: 16px 20px;
      border: 1.5px solid ${accent};
      background: #f8fafc;
      border-radius: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }
   .net-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.7px;
      color: ${accent};
    }
   .net-words {
      font-size: 13px;
      font-weight: 600;
      color: #1e293b;
      margin-top: 4px;
    }
   .net-amount {
      font-size: 24px;
      font-weight: 800;
      color: #0f172a;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      white-space: nowrap;
    }
   .footer-sign {
      margin-top: 28px;
      padding-top: 16px;
      border-top: 1px dashed #cbd5e1;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 24px;
    }
   .footer-note {
      font-size: 11px;
      color: #64748b;
      max-width: 65%;
      line-height: 1.5;
    }
   .sign-box {
      text-align: right;
      min-width: 210px;
    }
   .sign-line {
      border-top: 1px solid #94a3b8;
      padding-top: 6px;
      font-size: 12.5px;
      font-weight: 700;
      color: #0f172a;
    }
   .sign-title {
      font-size: 11px;
      color: #64748b;
    }
    @media print {
      body { background: #ffffff; padding: 0; }
     .toolbar { display: none!important; }
     .sheet { box-shadow: none; border-radius: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <button class="btn btn-secondary" onclick="window.close()">Close</button>
    <button class="btn btn-primary" onclick="window.print()">Print / Save Official PDF</button>
  </div>

  <div class="sheet">
    <header class="letterhead">
      <div class="brand-left">
        ${logoMarkup}
        <div>
          <h1 class="company-name">${escapeHtml(companyName)}</h1>
          <div class="company-tagline">${escapeHtml(companyTagline)}</div>
          <div class="company-meta">
            <div>${escapeHtml(companyAddress)}</div>
            ${contactBits ? `<div>${contactBits}</div>` : ''}
            ${taxBits ? `<div>${taxBits}</div>` : ''}
          </div>
        </div>
      </div>
      <div class="slip-badge-box">
        <div class="slip-badge">Salary Payslip</div>
        <div class="slip-month">${escapeHtml(slip.cycleMonth)}</div>
        <div class="slip-ref">Disbursed: ${escapeHtml(slip.disbursedOn)}</div>
        <div class="slip-ref">Ref: ${escapeHtml(slip.neftRef)}</div>
      </div>
    </header>

    <div class="section-title">Employee &amp; Statutory Details</div>
    <table class="emp-grid">
      <tr>
        <td style="width:25%"><span class="emp-label">Employee Name</span><span class="emp-val">${escapeHtml(employee.name)}</span></td>
        <td style="width:25%"><span class="emp-label">Employee Code</span><span class="emp-val mono">${escapeHtml(employee.employeeCode || '—')}</span></td>
        <td style="width:25%"><span class="emp-label">Designation</span><span class="emp-val">${escapeHtml(employee.designation || '—')}</span></td>
        <td style="width:25%"><span class="emp-label">Department</span><span class="emp-val">${escapeHtml(employee.department || '—')}</span></td>
      </tr>
      <tr>
        <td><span class="emp-label">Branch / Location</span><span class="emp-val">${escapeHtml(employee.branchName || '—')}</span></td>
        <td><span class="emp-label">Bank Name &amp; Account</span><span class="emp-val mono">${escapeHtml([employee.bankName, employee.accountMasked].filter(Boolean).join(' • ') || '—')}</span></td>
        <td><span class="emp-label">PAN / IFSC</span><span class="emp-val mono">${escapeHtml([employee.panNumber, employee.ifscCode].filter(Boolean).join(' / ') || '—')}</span></td>
        <td><span class="emp-label">UAN / PF Number</span><span class="emp-val mono">${escapeHtml([employee.uanNumber, employee.pfNumber].filter(Boolean).join(' / ') || '—')}</span></td>
      </tr>
      ${
        basisDays !== undefined && paidDays !== undefined
          ? `<tr>
        <td><span class="emp-label">Pay Basis Days</span><span class="emp-val mono">${escapeHtml(basisDays)} Days</span></td>
        <td><span class="emp-label">Paid Days</span><span class="emp-val mono" style="color:#065f46">${escapeHtml(paidDays)} Days</span></td>
        <td><span class="emp-label">LOP / Unpaid Days</span><span class="emp-val mono" style="color:${lopDays > 0 ? '#991b1b' : '#475569'}">${escapeHtml(lopDays)} Days${lopDeduction > 0 ? ` (-${escapeHtml(formatInr(lopDeduction))})` : ''}</span></td>
        <td><span class="emp-label">Attendance Remarks</span><span class="emp-val">${escapeHtml(slip.reconciliationNote || 'Standard Attendance')}</span></td>
      </tr>`
          : ''
      }
    </table>

    <div class="pay-columns">
      <table class="pay-table">
        <thead>
          <tr>
            <th class="earn-head">Earnings (A)</th>
            <th class="earn-head amt-col">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Basic Salary</td>
            <td class="amt-col mono">${formatInr(slip.basicSalary)}</td>
          </tr>
          <tr>
            <td>House Rent Allowance (HRA)</td>
            <td class="amt-col mono">${formatInr(slip.hraAllowance)}</td>
          </tr>
          <tr>
            <td>Special Allowances</td>
            <td class="amt-col mono">${formatInr(slip.specialAllowance)}</td>
          </tr>
          ${overtimePay > 0 ? `<tr><td>Overtime Allowance</td><td class="amt-col mono">${formatInr(overtimePay)}</td></tr>` : ''}
          ${manualBonus > 0 ? `<tr><td>Bonus / Incentives</td><td class="amt-col mono">${formatInr(manualBonus)}</td></tr>` : ''}
          <tr class="total-row">
            <td>Gross Earnings (A)</td>
            <td class="amt-col mono" style="color:#065f46">${formatInr(grossEarnings)}</td>
          </tr>
        </tbody>
      </table>

      <table class="pay-table">
        <thead>
          <tr>
            <th class="ded-head">Deductions (B)</th>
            <th class="ded-head amt-col">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Provident Fund (PF)</td>
            <td class="amt-col mono">${formatInr(slip.pfDeduction)}</td>
          </tr>
          <tr>
            <td>Income Tax (TDS)</td>
            <td class="amt-col mono">${formatInr(slip.tdsDeduction)}</td>
          </tr>
          <tr>
            <td>Salary Advance / Loan EMI</td>
            <td class="amt-col mono">${formatInr(slip.loanEmiDeduction)}</td>
          </tr>
          ${manualDeduction > 0 ? `<tr><td>Other Deductions / Penalties</td><td class="amt-col mono">${formatInr(manualDeduction)}</td></tr>` : ''}
          <tr class="total-row">
            <td>Total Deductions (B)</td>
            <td class="amt-col mono" style="color:#991b1b">${formatInr(totalDeductions)}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="net-box">
      <div>
        <div class="net-label">Net Payable Disbursed (A - B) &bull; NEFT Transfer</div>
        <div class="net-words">${escapeHtml(netWords)}</div>
      </div>
      <div class="net-amount">${formatInr(slip.netPayable)}</div>
    </div>

    <footer class="footer-sign">
      <div class="footer-note">
        <strong>Note:</strong> ${escapeHtml(footerNote)}
      </div>
      <div class="sign-box">
        <div class="sign-line">${escapeHtml(signatoryName)}</div>
        <div class="sign-title">${escapeHtml(signatoryTitle)}</div>
      </div>
    </footer>
  </div>

  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print(); }, 250);
    });
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}

