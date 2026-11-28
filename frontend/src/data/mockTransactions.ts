export interface TransactionItem {
  id: string;
  refId: string;
  customerName: string;
  customerIdentifier: string;
  operator: string;
  circle?: string;
  amount: number;
  commission: number;
  status: 'Success' | 'Processing' | 'Failed' | 'Refunded';
  timestamp: string;
  paymentMode: 'UPI' | 'NetBanking' | 'DebitCard' | 'CreditCard' | 'Wallet';
  gatewayResponse: string;
}

const FIRST_NAMES = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Pooja', 'Ankit', 'Neha', 'Rohan', 'Kavita', 'Sanjay', 'Deepa', 'Manoj', 'Sunita', 'Arjun', 'Meera', 'Gaurav', 'Shweta'];
const LAST_NAMES = ['Sharma', 'Verma', 'Patel', 'Singh', 'Gupta', 'Kumar', 'Mehta', 'Reddy', 'Chopra', 'Yadav', 'Joshi', 'Nair', 'Iyer', 'Agarwal', 'Saxena'];
const CIRCLES = ['Delhi NCR', 'Mumbai', 'Karnataka', 'Maharashtra', 'Gujarat', 'Tamil Nadu', 'UP East', 'Punjab', 'Rajasthan', 'West Bengal', 'Kerala'];
const MODES: ('UPI' | 'NetBanking' | 'DebitCard' | 'CreditCard' | 'Wallet')[] = ['UPI', 'NetBanking', 'DebitCard', 'CreditCard', 'Wallet'];

export const generateMockTransactions = (serviceId: string, operators: string[], prefix: string, commissionRate = 1.5): TransactionItem[] => {
  const list: TransactionItem[] = [];
  const baseCount = 28;

  for (let i = 1; i <= baseCount; i++) {
    const fName = FIRST_NAMES[(i * 3 + serviceId.length) % FIRST_NAMES.length];
    const lName = LAST_NAMES[(i * 5 + serviceId.length) % LAST_NAMES.length];
    const op = operators[i % operators.length];
    const circle = CIRCLES[i % CIRCLES.length];
    
    // Amount ranges based on service type
    let amt = 299;
    if (serviceId.includes('electricity') || serviceId.includes('water')) {
      amt = 1150 + (i * 240) % 4800;
    } else if (serviceId.includes('loan')) {
      amt = 4500 + (i * 1200) % 22000;
    } else if (serviceId.includes('insurance')) {
      amt = 3200 + (i * 1500) % 18000;
    } else if (serviceId.includes('challan')) {
      amt = [500, 1000, 1500, 2000, 2500][i % 5];
    } else if (serviceId.includes('gas-cylinder')) {
      amt = [903, 915, 925, 930][i % 4];
    } else if (serviceId.includes('piped-gas')) {
      amt = 650 + (i * 110) % 1800;
    } else if (serviceId.includes('fastag')) {
      amt = [500, 1000, 1500, 2000, 3000][i % 5];
    } else if (serviceId.includes('broadband')) {
      amt = [589, 799, 999, 1199, 1499][i % 5];
    } else if (serviceId.includes('dth') || serviceId.includes('mobile')) {
      amt = [199, 299, 399, 479, 666, 719, 839, 999, 1499, 2999][i % 10];
    } else {
      amt = 250 + (i * 120) % 1800;
    }

    const commission = Math.round(amt * (commissionRate / 100) * 100) / 100;

    // Status distribution
    let status: 'Success' | 'Processing' | 'Failed' | 'Refunded' = 'Success';
    let gatewayResp = 'TXN_SUCCESS: Operator Confirmed';

    if (i % 9 === 0) {
      status = 'Processing';
      gatewayResp = 'PENDING: Awaiting Operator BBPS Acknowledgment';
    } else if (i % 13 === 0) {
      status = 'Failed';
      gatewayResp = 'ERR_BILLER_TIMEOUT: Central Switch response timeout';
    } else if (i % 17 === 0) {
      status = 'Refunded';
      gatewayResp = 'REFUND_SETTLED: Credited back to customer account';
    }

    const min = (i * 14) % 55;
    const hour = 10 + (i % 12);
    const day = 10 - Math.floor(i / 6);
    const dateStr = `${day < 10 ? '0' + day : day} Oct 2026, ${hour < 10 ? '0' + hour : hour}:${min < 10 ? '0' + min : min} IST`;

    // Identifier
    let identifier = '';
    if (prefix === '+91 ') {
      identifier = `+91 98${(10000000 + i * 34567).toString().slice(0, 8)}`;
    } else {
      identifier = `${prefix}${100000 + i * 2345}`;
    }

    const code = serviceId.replace('-', '').toUpperCase().slice(0, 4);

    list.push({
      id: `TXN${1000000 + i * 876}`,
      refId: `BBPS_${code}_${900000 + i * 111}`,
      customerName: `${fName} ${lName}`,
      customerIdentifier: identifier,
      operator: op,
      circle,
      amount: amt,
      commission,
      status,
      timestamp: dateStr,
      paymentMode: MODES[i % MODES.length],
      gatewayResponse: gatewayResp
    });
  }

  return list;
};
