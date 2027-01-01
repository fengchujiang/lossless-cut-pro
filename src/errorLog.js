// Renderer-side error logger.
//
// Installs global hooks (console.error / console.warn, window error, unhandled
// promise rejections) and forwards every entry to the main process
// (public/errorLog.js) over IPC, where it is appended to the daily log file
// under <program dir>/logs/.
//
// This module is imported first in src/index.jsx so the hooks exist before any
// other module (and third-party dependency) starts running.

let ipcRenderer;
try {
  const electron = window.require('electron'); // eslint-disable-line
  ipcRenderer = electron && electron.ipcRenderer ? electron.ipcRenderer : undefined;
} catch (err) {
  ipcRenderer = undefined;
}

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

let consoleHooked = false;

function truncate(str) {
  if (typeof str !== 'string') return str;
  if (str.length <= MAX_STRING_LENGTH) return str;
  return `${str.slice(0, MAX_STRING_LENGTH)}... [truncated, ${str.length - MAX_STRING_LENGTH} chars omitted]`;
}

function isErrorLike(value) {
  return value instanceof Error
    || Boolean(value && typeof value === 'object' && typeof value.message === 'string' && typeof value.stack === 'string');
}

// Convert any value (Error, circular object, DOM node, buffer, ...) into plain
// JSON-safe data that is detailed but can never fail to serialize/clone over IPC.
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
    } else if (typeof Node !== 'undefined' && value instanceof Node) {
      result = `[DOM ${value.nodeName}]`;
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

// Forward a single error entry to the main process (which owns the log file).
// Safe to call from anywhere: never throws, no-op when IPC is unavailable.
function logError({ level = 'error', category, message, error, details } = {}) {
  if (!ipcRenderer) return;
  try {
    let messageText;
    if (typeof message === 'string') messageText = message;
    else if (isErrorLike(message)) messageText = `${message.name || 'Error'}: ${message.message || ''}`;
    else if (message === undefined || message === null) messageText = undefined;
    else messageText = String(message);

    const payload = {
      level: ['error', 'warn', 'info'].includes(level) ? level : 'error',
    };
    if (category) payload.category = String(category);
    if (messageText) payload.message = messageText.slice(0, MAX_MESSAGE_LENGTH);
    if (error !== undefined) payload.error = toPlain(error);
    if (details !== undefined) payload.details = toPlain(details);
    ipcRenderer.send('log-error', payload);
  } catch (err) {
    // logging must never break the app
  }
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

// Intercept console.error / console.warn so every failure that the codebase
// logs (ffmpeg, probe, EDL save/load, export, preferences, ...) is captured.
function installConsoleHook() {
  if (consoleHooked) return;
  consoleHooked = true;
  const origError = console.error.bind(console);
  const origWarn = console.warn.bind(console);

  console.error = (...args) => {
    try {
      logError(buildConsoleEntry('error', args));
    } catch (err) {
      // ignore
    }
    origError(...args);
  };
  console.warn = (...args) => {
    try {
      // Electron prints its own dev-only security warnings (Disabled webSecurity,
      // allowRunningInsecureContent, webFrame.executeJavaScript, ...) through
      // console.warn. They are not application problems and disappear in
      // packaged builds, so keep them out of the error log.
      const firstArg = typeof args[0] === 'string' ? args[0] : '';
      const isElectronSecurityWarning = /^%cElectron Security Warning/.test(firstArg) || /^\(electron\) Security Warning:/.test(firstArg);
      if (!isElectronSecurityWarning) logError(buildConsoleEntry('warn', args));
    } catch (err) {
      // ignore
    }
    origWarn(...args);
  };
}

// Global uncaught runtime errors, failed resource loads and unhandled promise
// rejections inside the renderer.
function installGlobalHandlers() {
  window.addEventListener('error', (event) => {
    try {
      const { target } = event;
      if (target && target !== window && target.tagName) {
        const tagName = String(target.tagName).toLowerCase();
        logError({
          category: 'resource-load',
          message: `Failed to load <${tagName}> resource`,
          details: {
            tagName,
            src: target.currentSrc || target.src || target.href || undefined,
            id: target.id || undefined,
          },
        });
        return;
      }
      const errorMessage = event.message || (event.error && event.error.message) || 'Unknown window error';
      // Chromium reports ResizeObserver loop warnings as window errors even though
      // they are harmless layout notices, not application failures. Keep them out
      // of the error log so real issues stay visible.
      if (/ResizeObserver loop (limit exceeded|completed with undelivered notifications)/.test(errorMessage)) return;
      logError({
        category: 'window-error',
        message: errorMessage,
        error: event.error,
        details: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    } catch (err) {
      // ignore
    }
  }, true);

  window.addEventListener('unhandledrejection', (event) => {
    try {
      const { reason } = event;
      const errorLike = isErrorLike(reason);
      logError({
        category: 'unhandledrejection',
        message: errorLike
          ? `${reason.name || 'Error'}: ${reason.message || ''}`
          : `Unhandled promise rejection: ${String(reason)}`,
        error: errorLike ? reason : undefined,
        details: errorLike ? undefined : { reason: toPlain(reason) },
      });
    } catch (err) {
      // ignore
    }
  });
}

if (typeof window !== 'undefined') {
  installConsoleHook();
  installGlobalHandlers();
}

export default logError;
