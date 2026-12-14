/**
 * Enterprise WorkSync HRMS Form Validation Utilities & Regex Patterns
 * Standardized across all forms, modals, and input fields.
 */

export const REGEX_PATTERNS = {
  // RFC 5322 compliant email regex
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,

  // Standard 10-digit mobile number, optional +91 or 0 prefix
  PHONE: /^(?:(?:\+|0{0,2})91(\s*[-]\s*)?|[0]?)?[6789]\d{9}$/,

  // Human Name: 2-50 chars, alphabetic characters, spaces, dots, hyphens
  NAME: /^[a-zA-Z\s.'-]{2,60}$/,

  // Employee Code: EMP-XXX-000 or EMP-0000 format
  EMPLOYEE_CODE: /^EMP-[A-Z0-9]{3,8}$/i,

  // Indian PAN card: 5 letters, 4 digits, 1 letter
  PAN: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,

  // Indian Bank IFSC code: 4 letters, 0, 6 alphanumeric
  IFSC: /^[A-Z]{4}0[A-Z0-9]{6}$/,

  // Bank Account Number: 9 to 18 digits
  BANK_ACCOUNT: /^\d{9,18}$/,

  // UAN Number: 12 digits
  UAN: /^\d{12}$/,

  // Branch Code: 3-8 alphanumeric/hyphen uppercase chars (e.g. HYD-01, BLR-01)
  BRANCH_CODE: /^[A-Z0-9-]{3,8}$/i,

  // Positive integers/floats only
  POSITIVE_NUMBER: /^\d+(\.\d{1,2})?$/,

  // Standard safe text (no raw HTML tags or script injection)
  SAFE_TEXT: /^[^<>]*$/,
};

export interface ValidationResult {
  isValid: boolean;
  message: string;
}

export const validateEmail = (email: string): ValidationResult => {
  const trimmed = (email || '').trim();
  if (!trimmed) {
    return { isValid: false, message: 'Corporate email address is required.' };
  }
  if (!REGEX_PATTERNS.EMAIL.test(trimmed)) {
    return { isValid: false, message: 'Please enter a valid email address (e.g., name@company.com).' };
  }
  return { isValid: true, message: '' };
};

export const validatePhone = (phone: string, isRequired = false): ValidationResult => {
  const trimmed = (phone || '').trim();
  if (!trimmed) {
    if (isRequired) return { isValid: false, message: 'Contact phone number is required.' };
    return { isValid: true, message: '' };
  }
  // Remove non-digit characters for length check
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 12 ||!REGEX_PATTERNS.PHONE.test(trimmed)) {
    return { isValid: false, message: 'Please enter a valid 10-digit mobile number (e.g. 9820011223).' };
  }
  return { isValid: true, message: '' };
};

export const validateName = (name: string, fieldName = 'Full Name'): ValidationResult => {
  const trimmed = (name || '').trim();
  if (!trimmed) {
    return { isValid: false, message: `${fieldName} is required.` };
  }
  if (trimmed.length < 2) {
    return { isValid: false, message: `${fieldName} must be at least 2 characters long.` };
  }
  if (!REGEX_PATTERNS.NAME.test(trimmed)) {
    return { isValid: false, message: `${fieldName} can only contain letters, spaces, dots, or hyphens.` };
  }
  return { isValid: true, message: '' };
};

export const validateRequiredText = (val: string, fieldName: string, minLen = 2, maxLen = 250): ValidationResult => {
  const trimmed = (val || '').trim();
  if (!trimmed) {
    return { isValid: false, message: `${fieldName} is required.` };
  }
  if (trimmed.length < minLen) {
    return { isValid: false, message: `${fieldName} must be at least ${minLen} characters long.` };
  }
  if (trimmed.length > maxLen) {
    return { isValid: false, message: `${fieldName} cannot exceed ${maxLen} characters.` };
  }
  return { isValid: true, message: '' };
};

export const validateAmount = (
  value: number | string,
  fieldName = 'Amount',
  min = 100,
  max = 5000000
): ValidationResult => {
  const num = typeof value === 'number' ? value : Number(value);
  if (isNaN(num) || num <= 0) {
    return { isValid: false, message: `Please enter a valid positive number for ${fieldName}.` };
  }
  if (num < min) {
    return { isValid: false, message: `${fieldName} cannot be less than ₹${min.toLocaleString('en-IN')}.` };
  }
  if (num > max) {
    return { isValid: false, message: `${fieldName} cannot exceed ₹${max.toLocaleString('en-IN')}.` };
  }
  return { isValid: true, message: '' };
};

export const validateDateRange = (startDateStr: string, endDateStr: string): ValidationResult => {
  if (!startDateStr ||!endDateStr) {
    return { isValid: false, message: 'Both start date and end date are required.' };
  }
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { isValid: false, message: 'Please select valid dates.' };
  }
  if (end < start) {
    return { isValid: false, message: 'End date cannot be earlier than start date.' };
  }
  return { isValid: true, message: '' };
};

export const validatePassword = (password: string, minLength = 6): ValidationResult => {
  if (!password) {
    return { isValid: false, message: 'Password is required.' };
  }
  if (password.length < minLength) {
    return { isValid: false, message: `Password must be at least ${minLength} characters in length.` };
  }
  return { isValid: true, message: '' };
};

export const validatePAN = (pan: string, isRequired = false): ValidationResult => {
  const trimmed = (pan || '').trim().toUpperCase();
  if (!trimmed) {
    return isRequired ? { isValid: false, message: 'PAN number is required.' } : { isValid: true, message: '' };
  }
  if (!REGEX_PATTERNS.PAN.test(trimmed)) {
    return { isValid: false, message: 'Invalid PAN format (e.g. ABCDE1234F).' };
  }
  return { isValid: true, message: '' };
};

export const validateIFSC = (ifsc: string, isRequired = false): ValidationResult => {
  const trimmed = (ifsc || '').trim().toUpperCase();
  if (!trimmed) {
    return isRequired ? { isValid: false, message: 'IFSC code is required.' } : { isValid: true, message: '' };
  }
  if (!REGEX_PATTERNS.IFSC.test(trimmed)) {
    return { isValid: false, message: 'Invalid IFSC format (e.g. HDFC0001245).' };
  }
  return { isValid: true, message: '' };
};

export const validateBankAccount = (acct: string, isRequired = false): ValidationResult => {
  const trimmed = (acct || '').trim();
  if (!trimmed) {
    return isRequired ? { isValid: false, message: 'Account number is required.' } : { isValid: true, message: '' };
  }
  if (!REGEX_PATTERNS.BANK_ACCOUNT.test(trimmed)) {
    return { isValid: false, message: 'Account number must be 9 to 18 digits.' };
  }
  return { isValid: true, message: '' };
};

export const validateUAN = (uan: string, isRequired = false): ValidationResult => {
  const trimmed = (uan || '').trim();
  if (!trimmed) {
    return isRequired ? { isValid: false, message: 'UAN is required.' } : { isValid: true, message: '' };
  }
  if (!REGEX_PATTERNS.UAN.test(trimmed)) {
    return { isValid: false, message: 'UAN must be exactly 12 digits.' };
  }
  return { isValid: true, message: '' };
};

export const validateBranchCode = (code: string): ValidationResult => {
  const trimmed = (code || '').trim().toUpperCase();
  if (!trimmed) {
    return { isValid: false, message: 'Branch code is required.' };
  }
  if (!REGEX_PATTERNS.BRANCH_CODE.test(trimmed)) {
    return { isValid: false, message: 'Branch code must be 3-8 alphanumeric/hyphen chars (e.g. HYD-01).' };
  }
  return { isValid: true, message: '' };
};

export const validateEmployeeCode = (code: string, isRequired = true): ValidationResult => {
  const trimmed = (code || '').trim().toUpperCase();
  if (!trimmed) {
    return isRequired ? { isValid: false, message: 'Employee code is required.' } : { isValid: true, message: '' };
  }
  if (!REGEX_PATTERNS.EMPLOYEE_CODE.test(trimmed)) {
    return { isValid: false, message: 'Employee code must look like EMP-1042.' };
  }
  return { isValid: true, message: '' };
};

export const calculateInclusiveDays = (startDateStr: string, endDateStr?: string): number => {
  if (!startDateStr) return 1;
  const start = new Date(startDateStr);
  const end = new Date(endDateStr || startDateStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 1;
  const diffMs = end.getTime() - start.getTime();
  return Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);
};

/**
 * Standard project-wide display date formatter: always returns DD/MM/YY (e.g. 14/12/26).
 */
export const formatDateDDMMYY = (input?: string | Date | null): string => {
  if (!input) return '--';
  if (input instanceof Date) {
    if (isNaN(input.getTime())) return '--';
    const dd = String(input.getDate()).padStart(2, '0');
    const mm = String(input.getMonth() + 1).padStart(2, '0');
    const yy = String(input.getFullYear()).slice(-2);
    return `${dd}/${mm}/${yy}`;
  }

  const raw = String(input).trim();
  if (!raw || raw === '--') return raw || '--';

  // Fast-path YYYY-MM-DD or ISO timestamp
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1].slice(-2)}`;
  }

  // DD/MM/YYYY -> DD/MM/YY
  const ddmmyyyy = raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (ddmmyyyy) {
    return `${ddmmyyyy[1]}/${ddmmyyyy[2]}/${ddmmyyyy[3].slice(-2)}`;
  }

  // Already DD/MM/YY
  if (/^\d{2}\/\d{2}\/\d{2}$/.test(raw)) {
    return raw;
  }

  // Fallback for "14 Dec 2026" etc.
  const parsed = new Date(raw);
  if (!isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, '0');
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const yy = String(parsed.getFullYear()).slice(-2);
    return `${dd}/${mm}/${yy}`;
  }

  return raw;
};
