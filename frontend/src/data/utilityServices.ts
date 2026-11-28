export interface UtilityServiceConfig {
  id: string;
  name: string;
  category: string;
  categoryId: string;
  icon: string;
  description: string;
  badge?: string;
  themeColor: string;
  operators: string[];
  placeholderLabel: string;
  numberPrefix: string;
  commissionRate: number; // percentage
}

export interface ServiceCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  services: UtilityServiceConfig[];
}

export const UTILITY_CATEGORIES: ServiceCategory[] = [
  {
    id: 'recharge-entertainment',
    name: 'Recharge & Connectivity',
    icon: 'bi-phone',
    description: 'Prepaid, postpaid mobile packs, DTH top-ups and broadband connections',
    services: [
      {
        id: 'mobile-recharge',
        name: 'Mobile Recharge',
        category: 'Recharge & Connectivity',
        categoryId: 'recharge-entertainment',
        icon: 'bi-phone',
        description: 'Instant prepaid recharges & postpaid bill payments across Indian telecom operators',
        badge: 'High Volume',
        themeColor: 'theme-blue',
        operators: ['Jio Prepaid', 'Airtel India', 'Vi (Vodafone Idea)', 'BSNL Mobile'],
        placeholderLabel: '10-Digit Mobile Number',
        numberPrefix: '+91 ',
        commissionRate: 2.2
      },
      {
        id: 'dth-recharge',
        name: 'DTH Recharge',
        category: 'Recharge & Connectivity',
        categoryId: 'recharge-entertainment',
        icon: 'bi-tv',
        description: 'Satellite television smart card and subscriber account balance recharge',
        themeColor: 'theme-purple',
        operators: ['Tata Play', 'Airtel Digital TV', 'Dish TV', 'Sun Direct', 'D2H'],
        placeholderLabel: 'Subscriber ID / Smart Card No',
        numberPrefix: 'DTH-',
        commissionRate: 2.5
      },
      {
        id: 'broadband-bill',
        name: 'Broadband & Landline',
        category: 'Recharge & Connectivity',
        categoryId: 'recharge-entertainment',
        icon: 'bi-telephone',
        description: 'High-speed fiber optic internet and fixed landline telephone bill payments',
        themeColor: 'theme-teal',
        operators: ['Airtel Xstream Fiber', 'JioFiber', 'ACT Fibernet', 'BSNL Bharat Fiber', 'Hathway Broadband'],
        placeholderLabel: 'Account Number / Landline STD No',
        numberPrefix: 'BB-',
        commissionRate: 1.5
      }
    ]
  },
  {
    id: 'utilities-bills',
    name: 'Utility & Municipal Bills',
    icon: 'bi-lightning-charge',
    description: 'Electricity distribution, municipal water and piped/cylinder gas settlements',
    services: [
      {
        id: 'electricity-bill',
        name: 'Electricity Bill',
        category: 'Utility & Municipal Bills',
        categoryId: 'utilities-bills',
        icon: 'bi-lightbulb',
        description: 'State electricity board and private power discom utility bill settlements',
        badge: 'BBPS',
        themeColor: 'theme-yellow',
        operators: ['BSES Rajdhani (Delhi)', 'Tata Power (Mumbai)', 'BESCOM (Karnataka)', 'TNEB (Tamil Nadu)', 'UPPCL (Uttar Pradesh)', 'PSPCL (Punjab)'],
        placeholderLabel: 'Consumer CA / Account Number',
        numberPrefix: 'CA-',
        commissionRate: 0.8
      },
      {
        id: 'water-bill',
        name: 'Water Bill',
        category: 'Utility & Municipal Bills',
        categoryId: 'utilities-bills',
        icon: 'bi-droplet-half',
        description: 'Municipal water supply boards, sewerage authorities & tanker billing',
        themeColor: 'theme-blue',
        operators: ['Delhi Jal Board (DJB)', 'Bangalore Water Supply (BWSSB)', 'MCGM (Mumbai)', 'Hyderabad Water (HMWSSB)', 'Chennai Metro Water'],
        placeholderLabel: 'Consumer K Number / RR Number',
        numberPrefix: 'WTR-',
        commissionRate: 1.0
      },
      {
        id: 'piped-gas',
        name: 'Piped Gas Bill',
        category: 'Utility & Municipal Bills',
        categoryId: 'utilities-bills',
        icon: 'bi-fire',
        description: 'Piped Natural Gas (PNG) domestic and commercial supply meter billing',
        themeColor: 'theme-red',
        operators: ['Indraprastha Gas (IGL)', 'Mahanagar Gas (MGL)', 'Adani Total Gas', 'Gujarat Gas Ltd', 'Torrent Gas'],
        placeholderLabel: 'BP / Customer Account Number',
        numberPrefix: 'PNG-',
        commissionRate: 1.2
      },
      {
        id: 'gas-cylinder',
        name: 'Book a Cylinder',
        category: 'Utility & Municipal Bills',
        categoryId: 'utilities-bills',
        icon: 'bi-badge-ad',
        description: 'LPG cooking cylinder refilling & online distributor booking',
        themeColor: 'theme-orange',
        operators: ['Indane Gas (Indian Oil)', 'Bharat Gas (BPCL)', 'HP Gas (HPCL)'],
        placeholderLabel: '17-Digit LPG ID / Registered Mobile',
        numberPrefix: 'LPG-',
        commissionRate: 1.5
      }
    ]
  },
  {
    id: 'financial-challan',
    name: 'Toll, Financial & Challan',
    icon: 'bi-shield-check',
    description: 'National highway toll, insurance premiums, EMI collections and traffic fines',
    services: [
      {
        id: 'fastag-recharge',
        name: 'FASTag Recharge',
        category: 'Toll, Financial & Challan',
        categoryId: 'financial-challan',
        icon: 'bi-credit-card-2-front',
        description: 'National Electronic Toll Collection (NETC) vehicle tag instant balance reload',
        badge: 'Instant',
        themeColor: 'theme-green',
        operators: ['ICICI Bank FASTag', 'HDFC Bank FASTag', 'SBI FASTag', 'IDFC FIRST FASTag', 'Axis Bank FASTag'],
        placeholderLabel: 'Vehicle Registration No (e.g. DL01AB1234)',
        numberPrefix: 'VRN-',
        commissionRate: 1.2
      },
      {
        id: 'loan-emi',
        name: 'Loan EMI Payment',
        category: 'Toll, Financial & Challan',
        categoryId: 'financial-challan',
        icon: 'bi-cash-coin',
        description: 'Personal, auto, home loan installment and NBFC collection settlements',
        themeColor: 'theme-indigo',
        operators: ['Bajaj Finance Ltd', 'Hero Fincorp', 'Muthoot Finance', 'Home Credit India', 'Tata Capital', 'Shriram Finance'],
        placeholderLabel: 'Loan Account Number (LAN)',
        numberPrefix: 'LAN-',
        commissionRate: 0.9
      },
      {
        id: 'insurance-lic',
        name: 'Insurance / LIC',
        category: 'Toll, Financial & Challan',
        categoryId: 'financial-challan',
        icon: 'bi-umbrella',
        description: 'Life insurance premium renewals, general insurance and LIC policy payments',
        badge: 'Verified',
        themeColor: 'theme-purple',
        operators: ['Life Insurance Corporation (LIC)', 'HDFC Life', 'ICICI Prudential Life', 'SBI Life Insurance', 'Max Life', 'Tata AIA Life'],
        placeholderLabel: 'Policy Number',
        numberPrefix: 'POL-',
        commissionRate: 1.1
      },
      {
        id: 'challan',
        name: 'Traffic Challan',
        category: 'Toll, Financial & Challan',
        categoryId: 'financial-challan',
        icon: 'bi-stoplights',
        description: 'State traffic police e-challan verification and instant online fine clearance',
        themeColor: 'theme-red',
        operators: ['Delhi Traffic Police', 'Maharashtra Traffic Police', 'Karnataka Traffic Police', 'UP Traffic Police', 'Gujarat Police E-Challan'],
        placeholderLabel: 'Challan Number / Vehicle Number',
        numberPrefix: 'CHL-',
        commissionRate: 0.5
      }
    ]
  }
];

export const getAllUtilityServices = (): UtilityServiceConfig[] => {
  return UTILITY_CATEGORIES.flatMap(cat => cat.services);
};

export const getUtilityServiceById = (id: string): UtilityServiceConfig | undefined => {
  return getAllUtilityServices().find(s => s.id === id);
};
