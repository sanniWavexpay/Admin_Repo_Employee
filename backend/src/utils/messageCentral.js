/**
 * MessageCentral VerifyNow v3 OTP utility (supports EMAIL & SMS without storing plaintext OTPs).
 * Credentials are read strictly from environment variables.
 */

let cachedToken = null;
let cachedTokenAt = 0;
const TOKEN_TTL_MS = 50 * 60 * 1000; // 50 minutes

function getConfig() {
  const baseUrl = String(process.env.MESSAGE_CENTRAL_BASE_URL || 'https://cpaas.messagecentral.com').replace(/\/+$/, '');
  const customerId = String(process.env.MESSAGE_CENTRAL_CUSTOMER_ID || '').trim();
  const key = String(process.env.MESSAGE_CENTRAL_KEY || '').trim();
  const email = String(process.env.MESSAGE_CENTRAL_EMAIL || '').trim();
  const country = String(process.env.MESSAGE_CENTRAL_COUNTRY || '91').trim();
  return { baseUrl, customerId, key, email, country };
}

function isMessageCentralConfigured() {
  const { customerId, key } = getConfig();
  return Boolean(customerId && key);
}

async function getAuthToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken && Date.now() - cachedTokenAt < TOKEN_TTL_MS) {
    return cachedToken;
  }
  const { baseUrl, customerId, key, email, country } = getConfig();
  if (!customerId || !key) {
    throw new Error('MessageCentral credentials are not configured.');
  }

  const params = new URLSearchParams({
    customerId,
    key,
    scope: 'NEW',
    country,
    ...(email ? { email } : {}),
  });

  const res = await fetch(`${baseUrl}/auth/v1/authentication/token?${params.toString()}`, {
    method: 'GET',
    headers: { accept: '*/*' },
  });
  const data = await res.json().catch(() => ({}));
  const token = data?.token || data?.data?.token;
  if (!res.ok || !token) {
    throw new Error(data?.message || `MessageCentral token error (HTTP ${res.status})`);
  }

  cachedToken = token;
  cachedTokenAt = Date.now();
  return token;
}

function normalizeIndianPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return '';
}

async function sendOtp({ channel = 'EMAIL', email, phone, otpLength = 6 }) {
  const { baseUrl, country } = getConfig();
  const useSms = channel === 'SMS';
  const cleanPhone = normalizeIndianPhone(phone);

  const params = new URLSearchParams({
    otpLength: String(otpLength),
  });

  if (useSms) {
    if (!cleanPhone) {
      throw new Error('Valid 10-digit mobile number is required for SMS OTP.');
    }
    params.set('flowType', 'SMS');
    params.set('countryCode', country);
    params.set('mobileNumber', cleanPhone);
  } else {
    if (!email) {
      throw new Error('Valid email address is required for Email OTP.');
    }
    params.set('flowType', 'EMAIL');
    params.set('email', String(email).trim().toLowerCase());
  }

  const attempt = async (forceRefresh) => {
    const authToken = await getAuthToken(forceRefresh);
    const res = await fetch(`${baseUrl}/verification/v3/send?${params.toString()}`, {
      method: 'POST',
      headers: { accept: '*/*', authToken },
    });
    const data = await res.json().catch(() => ({}));
    return { res, data };
  };

  let { res, data } = await attempt(false);
  if (res.status === 401) {
    ({ res, data } = await attempt(true));
  }

  const verificationId = data?.data?.verificationId;
  if (!res.ok || !verificationId) {
    const msg = data?.message || data?.data?.errorMessage || `Failed to send ${useSms ? 'SMS' : 'Email'} OTP (HTTP ${res.status})`;
    throw new Error(msg);
  }

  const targetMasked = useSms
    ? `+${country} ••••••${cleanPhone.slice(-4)}`
    : (() => {
        const [u, d] = String(email).trim().toLowerCase().split('@');
        return `${u.slice(0, 2)}***@${d || ''}`;
      })();

  return {
    verificationId: String(verificationId),
    channel: useSms ? 'SMS' : 'EMAIL',
    targetMasked,
  };
}

async function validateOtp({ verificationId, code }) {
  const { baseUrl } = getConfig();
  const params = new URLSearchParams({
    verificationId: String(verificationId || '').trim(),
    code: String(code || '').trim(),
  });

  const attempt = async (forceRefresh) => {
    const authToken = await getAuthToken(forceRefresh);
    const res = await fetch(`${baseUrl}/verification/v3/validateOtp?${params.toString()}`, {
      method: 'GET',
      headers: { accept: '*/*', authToken },
    });
    const data = await res.json().catch(() => ({}));
    return { res, data };
  };

  let { res, data } = await attempt(false);
  if (res.status === 401) {
    ({ res, data } = await attempt(true));
  }

  const vStatus = String(data?.data?.verificationStatus || '').toUpperCase();
  const ok = res.ok && (vStatus === 'VERIFICATION_COMPLETED' || Number(data?.responseCode) === 200);
  if (!ok) {
    return {
      valid: false,
      message: data?.message || 'Invalid or expired verification code (OTP).',
    };
  }
  return { valid: true };
}

module.exports = {
  isMessageCentralConfigured,
  normalizeIndianPhone,
  sendOtp,
  validateOtp,
};
