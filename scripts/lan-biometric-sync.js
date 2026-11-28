/**
 * WorkSync Local LAN Biometric Bridge Agent (Zero-Dependency Node 18+)
 * -------------------------------------------------------------------
 * Run this script on any Windows/Linux PC inside an office LAN where the
 * Thumb / Face Biometric machine (eSSL / ZKTeco / Hikvision) does not
 * have direct Cloud Push (ADMS).
 *
 * Usage:
 *   1. Register your terminal in WorkSync -> Organization & Branches -> Biometric Terminals
 *   2. Copy lan-config.example.json -> lan-config.json and paste deviceSN + apiKey
 *   3. Run continuous sync:   node lan-biometric-sync.js
 *   4. Test single scan:      node lan-biometric-sync.js --simulate EMP-2688
 */

const fs = require('fs');
const path = require('path');
const net = require('net');

const CONFIG_PATH = path.join(__dirname, 'lan-config.json');
const CACHE_PATH = path.join(__dirname, 'lan-synced-cache.json');

const loadConfig = () => {
  const target = fs.existsSync(CONFIG_PATH)
    ? CONFIG_PATH
    : path.join(__dirname, 'lan-config.example.json');
  const raw = fs.readFileSync(target, 'utf8');
  return JSON.parse(raw);
};

const loadCache = () => {
  try {
    if (fs.existsSync(CACHE_PATH)) {
      return new Set(JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8')));
    }
  } catch {
    // ignore corrupt cache
  }
  return new Set();
};

const saveCache = (set) => {
  const arr = Array.from(set).slice(-10000);
  fs.writeFileSync(CACHE_PATH, JSON.stringify(arr, null, 2));
};

/**
 * Parse standard ZKTeco/eSSL exported .dat/.txt/.csv attendance logs.
 * Supports:
 *   - Tab-separated:  2688\t2026-11-26 09:32:10\t1\t0
 *   - CSV:            EMP-2688,2026-11-26T09:32:10+05:30
 */
const parseAttendanceLogFile = (filePath) => {
  if (!filePath || !fs.existsSync(filePath)) return [];
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  const punches = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const parts = trimmed.includes('\t') ? trimmed.split('\t') : trimmed.split(',');
    if (parts.length < 2) continue;

    const employeeCode = parts[0].trim();
    const rawTime = parts[1].trim();
    const parsedDate = new Date(rawTime);
    if (!employeeCode || isNaN(parsedDate.getTime())) continue;

    punches.push({
      employeeCode,
      punchTime: parsedDate.toISOString(),
      dedupKey: `${employeeCode}|${parsedDate.toISOString()}`,
    });
  }
  return punches;
};

/**
 * Check if local TCP biometric terminal (default port 4370) is reachable on LAN.
 */
const pingTcpTerminal = (ip, port = 4370, timeoutMs = 2500) => {
  return new Promise((resolve) => {
    if (!ip) return resolve(false);
    const socket = new net.Socket();
    socket.setTimeout(timeoutMs);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });
    socket.connect(port, ip);
  });
};

/**
 * Push unsynced punch batch to WorkSync Cloud Webhook.
 */
const pushPunchesToCloud = async (config, punches) => {
  if (!punches.length) return { accepted: 0, results: [] };

  const res = await fetch(config.cloudWebhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-device-key': config.apiKey,
    },
    body: JSON.stringify({
      deviceSN: config.deviceSN,
      punches: punches.map((p) => ({
        employeeCode: p.employeeCode,
        punchTime: p.punchTime,
      })),
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.message || `HTTP ${res.status}`);
  }
  return data;
};

const runCycle = async (config) => {
  const cache = loadCache();
  const lanIp = config.machine?.lanIp;
  const lanPort = config.machine?.lanPort || 4370;

  if (lanIp) {
    const reachable = await pingTcpTerminal(lanIp, lanPort);
    console.log(
      `[${new Date().toLocaleTimeString()}] Terminal ${config.deviceSN} (${lanIp}:${lanPort}): ${
        reachable ? 'LAN ONLINE' : 'LAN UNREACHABLE (checking local log file)'
      }`
    );
  }

  const logPath = path.resolve(__dirname, config.machine?.logFilePath || './attlog.dat');
  const allPunches = parseAttendanceLogFile(logPath);
  const pending = allPunches.filter((p) => !cache.has(p.dedupKey));

  if (pending.length === 0) {
    console.log(`[${new Date().toLocaleTimeString()}] No new punches to sync.`);
    return;
  }

  console.log(`[${new Date().toLocaleTimeString()}] Pushing ${pending.length} new punch(es) to WorkSync...`);
  const resp = await pushPunchesToCloud(config, pending);
  console.log(`Synced: ${resp.accepted}/${resp.processed} accepted.`);

  for (const item of pending) {
    cache.add(item.dedupKey);
  }
  saveCache(cache);
};

(async () => {
  const config = loadConfig();
  const simIdx = process.argv.indexOf('--simulate');

  if (simIdx !== -1) {
    const empCode = process.argv[simIdx + 1] || 'EMP-2688';
    console.log(`Simulating LAN hardware punch for ${empCode} on ${config.deviceSN}...`);
    const resp = await pushPunchesToCloud(config, [
      { employeeCode: empCode, punchTime: new Date().toISOString() },
    ]);
    console.log('Cloud Webhook Response:', JSON.stringify(resp, null, 2));
    return;
  }

  const intervalMs = Math.max(10, Number(config.pollIntervalSeconds || 30)) * 1000;
  console.log(`WorkSync LAN Biometric Bridge started for ${config.deviceSN} (poll every ${intervalMs / 1000}s)`);

  await runCycle(config).catch((err) => console.error('Sync Error:', err.message));
  setInterval(() => {
    runCycle(config).catch((err) => console.error('Sync Error:', err.message));
  }, intervalMs);
})();

