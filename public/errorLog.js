// Central error log for the whole application (main process + renderer errors
// forwarded over IPC). Entries are appended to daily files:
//   <program dir>/logs/error-YYYY-MM-DD.log
// Log files older than 30 days are removed automatically on every startup.
//
// Logging must never throw: every failure inside this module is swallowed so a
// broken log can never break the app itself.

const electron = require('electron'); // eslint-disable-line import/no-extraneous-dependencies
const fs = require('fs');
const os = require('os');
const path = require('path');

const LOG_DIR_NAME = 'logs';
const RETENTION_DAYS = 30;
const MAX_STRING_LENGTH = 20000;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_ARRAY_ITEMS = 50;
const MAX_OBJECT_KEYS = 40;
const MAX_DEPTH = 5;

const ERROR_EXTRA_KEYS = [
  'code', 'errno', 'syscall', 'path', 'exitCode', 'signal', 'killed', 'failed',
  'timedOut', 'cmd', 'escapedCommand', 'shortMessage', 'command', 'originalMessage',
  'stdout', 'stderr',
];

let cachedLogDir;
let initialized = false;
let consoleHooked = false;

function pad(value, length = 2) {
  return String(value).padStart(length, '0');
}

function formatLocalTime(date) {
  const d = date instanceof Date ? date : new Date();
  const offsetMin = -d.getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const absOffset = Math.abs(offsetMin);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)} ${sign}${pad(Math.floor(absOffset / 60))}:${pad(absOffset % 60)}`;
}

function dayStamp(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function truncate(str) {
  if (typeof str !== 'string') return str;
  if (str.length <= MAX_STRING_LENGTH) return str;
  return `${str.slice(0, MAX_STRING_LENGTH)}... [truncated, ${str.length - MAX_STRING_LENGTH} chars omitted]`;
}

function isErrorLike(value) {
  return value instanceof Error
    || Boolean(value && typeof value === 'object' && typeof value.message === 'string' && typeof value.stack === 'string');
}

// Convert any value (Error, circular object, DOM-ish object, buffer, ...) into
// plain JSON-safe data that is detailed but can never fail to serialize.
function toPlain(value, depth = 0, seen = new WeakSet()) {
  if (value === null || value === undefined) return value;
  const valueType = typeof value;
  if (valueType === 'string') return truncate(value);
  if (valueType === 'number') return Number.isFinite(value) ? value : String(value);
  if (valueType === 'boolean') return value;
  if (valueType === 'bigint') return `${value}n`;
  if (valueType === 'symbol') return String(value);
  if (valueType === 'function') return `[Function ${value.name || 'anonymous'}]`;
  if (depth > MAX_DEPTH) return '[MaxDepth]';
  try {
    if (seen.has(value)) return '[Circular]';
    seen.add(value);
    let result;
    if (isErrorLike(value)) {
      const out = {
        name: value.name || 'Error',
        message: truncate(value.message || ''),
        stack: truncate(value.stack || ''),
      };
      ERROR_EXTRA_KEYS.forEach((key) => {
        if (value[key] !== undefined) out[key] = toPlain(value[key], depth + 1, seen);
      });
      Object.keys(value).forEach((key) => {
        if (!(key in out)) {
          try {
            out[key] = toPlain(value[key], depth + 1, seen);
          } catch (err) {
            out[key] = '[Unserializable]';
          }
        }
      });
      if (value.cause !== undefined) out.cause = toPlain(value.cause, depth + 1, seen);
      result = out;
    } else if (Array.isArray(value)) {
      result = value.slice(0, MAX_ARRAY_ITEMS).map((item) => toPlain(item, depth + 1, seen));
    } else if (value instanceof Date) {
      result = Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString();
    } else if (typeof Buffer !== 'undefined' && Buffer.isBuffer(value)) {
      result = `[Buffer ${value.length} bytes]`;
    } else {
      const out = {};
      Object.keys(value).slice(0, MAX_OBJECT_KEYS).forEach((key) => {
        try {
          out[key] = toPlain(value[key], depth + 1, seen);
        } catch (err) {
          out[key] = '[Unserializable]';
        }
      });
      result = out;
    }
    seen.delete(value);
    return result;
  } catch (err) {
    return '[Unserializable]';
  }
}

function formatConsoleArgs(args) {
  return args.map((arg) => {
    if (typeof arg === 'string') return arg;
    if (isErrorLike(arg)) return `${arg.name || 'Error'}: ${arg.message || ''}`;
    if (arg === undefined) return 'undefined';
    if (arg === null) return 'null';
    try {
      return JSON.stringify(toPlain(arg));
    } catch (err) {
      return String(arg);
    }
  }).join(' ').slice(0, MAX_MESSAGE_LENGTH);
}

// Packaged builds: the folder containing the executable (portable build: the
// folder of the portable .exe). Dev: the project folder.
function resolveBaseDir() {
  const { app } = electron;
  if (app.isPackaged) {
    if (process.env.PORTABLE_EXECUTABLE_DIR) return process.env.PORTABLE_EXECUTABLE_DIR;
    return path.dirname(app.getPath('exe'));
  }
  return app.getAppPath();
}

function getLogDir() {
  if (cachedLogDir) return cachedLogDir;
  const candidates = [];
  try {
    candidates.push(path.join(resolveBaseDir(), LOG_DIR_NAME));
  } catch (err) {
    // ignore and try the next candidate
  }
  try {
    candidates.push(path.join(electron.app.getPath('userData'), LOG_DIR_NAME));
  } catch (err) {
    // ignore and try the next candidate
  }
  for (let i = 0; i < candidates.length; i += 1) {
    const dir = candidates[i];
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.accessSync(dir, fs.constants.W_OK);
      cachedLogDir = dir;
      return cachedLogDir;
    } catch (err) {
      // try the next candidate
    }
  }
  cachedLogDir = candidates[0] || process.cwd();
  return cachedLogDir;
}

function getLogFilePath(date = new Date()) {
  return path.join(getLogDir(), `error-${dayStamp(date)}.log`);
}

// Remove daily log files whose date stamp is older than RETENTION_DAYS.
function pruneOldLogs() {
  const dir = getLogDir();
  const removed = [];
  const retentionMs = RETENTION_DAYS * 24 * 60 * 60 * 1000;
  try {
    const now = Date.now();
    fs.readdirSync(dir).forEach((name) => {
      const match = /^error-(\d{4})-(\d{2})-(\d{2})\.log$/.exec(name);
      if (!match) return;
      const fileTime = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])).getTime();
      if (!Number.isNaN(fileTime) && now - fileTime > retentionMs) {
        try {
          fs.unlinkSync(path.join(dir, name));
          removed.push(name);
        } catch (err) {
          // file may be locked by another process; keep going
        }
      }
    });
  } catch (err) {
    // directory unreadable; nothing we can do here
  }
  return removed;
}

function indentJson(value) {
  try {
    return JSON.stringify(value, null, 2)
      .split('\n')
      .map((line) => `    ${line}`)
      .join('\n');
  } catch (err) {
    return '    [Unserializable]';
  }
}

function formatEntry(entry) {
  const level = String(entry.level || 'error').toUpperCase();
  const tag = `${entry.source || 'main'}${entry.category ? `:${entry.category}` : ''}`;
  const message = entry.message !== undefined && entry.message !== null
    ? ` ${String(entry.message).slice(0, MAX_MESSAGE_LENGTH)}`
    : '';
  const lines = [`[${formatLocalTime(entry.time)}] [${level}] [${tag}]${message}`];
  if (entry.error !== undefined) lines.push(`  error:\n${indentJson(toPlain(entry.error))}`);
  if (entry.details !== undefined) lines.push(`  details:\n${indentJson(toPlain(entry.details))}`);
  return `${lines.join('\n')}\n\n`;
}

function appendEntry(entry) {
  try {
    const time = entry.time instanceof Date ? entry.time : new Date();
    const dir = getLogDir();
    if (!dir) return;
    fs.appendFileSync(getLogFilePath(time), formatEntry({ ...entry, time }), { encoding: 'utf8' });
  } catch (err) {
    // swallow: logging must never break the app
  }
}

function logMain({ level = 'error', category, message, error, details } = {}) {
  appendEntry({ level, source: 'main', category, message, error, details, time: new Date() });
}

function logRenderer(payload) {
  if (!payload || typeof payload !== 'object') return;
  const level = ['error', 'warn', 'info'].includes(payload.level) ? payload.level : 'error';
  appendEntry({
    time: new Date(),
    level,
    source: 'renderer',
    category: typeof payload.category === 'string' ? payload.category : undefined,
    message: typeof payload.message === 'string' ? payload.message : undefined,
    error: payload.error,
    details: payload.details,
  });
}

function buildConsoleEntry(level, args) {
  const firstError = args.find((arg) => isErrorLike(arg));
  const otherArgs = firstError ? args.filter((arg) => arg !== firstError) : args;
  return {
    level,
    category: 'console',
    message: formatConsoleArgs(args),
    error: firstError,
    details: otherArgs.length > 0 ? { args: otherArgs.map((arg) => toPlain(arg)) } : undefined,
  };
}

// Intercept console.error / console.warn in the main process so every logged
// failure (config store, ffmpeg, probe, i18n, ...) also lands in the log file.
function installConsoleHook() {
  if (consoleHooked) return;
  consoleHooked = true;
  const origError = console.error.bind(console);
  const origWarn = console.warn.bind(console);

  console.error = (...args) => {
    try {
      logMain(buildConsoleEntry('error', args));
    } catch (err) {
      // ignore
    }
    origError(...args);
  };
  console.warn = (...args) => {
    try {
      logMain(buildConsoleEntry('warn', args));
    } catch (err) {
      // ignore
    }
    origWarn(...args);
  };
}

// Called once at startup by public/electron.js: resolves the log folder, prunes
// old logs and writes a session-start marker (with runtime info) to today's file.
function init() {
  if (initialized) return getLogDir();
  initialized = true;
  installConsoleHook();
  const dir = getLogDir();
  const prunedOldLogs = pruneOldLogs();
  let appVersion;
  let isPackaged;
  try {
    appVersion = electron.app.getVersion();
    isPackaged = electron.app.isPackaged;
  } catch (err) {
    // ignore
  }
  logMain({
    level: 'info',
    category: 'session-start',
    message: 'App started',
    details: {
      appVersion,
      isPackaged,
      electron: process.versions.electron,
      chrome: process.versions.chrome,
      node: process.versions.node,
      platform: process.platform,
      arch: process.arch,
      osRelease: os.release(),
      pid: process.pid,
      logDir: dir,
      logFile: getLogFilePath(),
      prunedOldLogs,
    },
  });
  return dir;
}

// Open the log folder in the file manager (menu item "Error log").
function openLogDir(title) {
  const dir = getLogDir();
  const fail = (errMessage) => {
    try {
      if (title && electron.dialog && electron.dialog.showErrorBox) {
        electron.dialog.showErrorBox(title, `${dir}\n${errMessage || 'Unable to open folder'}`);
      }
    } catch (err) {
      // ignore
    }
  };
  try {
    const result = electron.shell.openPath(dir);
    if (result && typeof result.then === 'function') {
      result
        .then((errMessage) => { if (errMessage) fail(errMessage); })
        .catch((err) => fail(err && err.message ? err.message : String(err)));
    }
  } catch (err) {
    fail(err && err.message ? err.message : String(err));
  }
  return dir;
}

// Install the console hook as soon as the module is required, so even errors
// during startup (other modules loading, config store init) are captured.
installConsoleHook();

module.exports = {
  init,
  logMain,
  logRenderer,
  getLogDir,
  getLogFilePath,
  pruneOldLogs,
  openLogDir,
};
