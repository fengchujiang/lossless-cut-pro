const electron = require('electron'); // eslint-disable-line
const isDev = require('electron-is-dev');
const unhandled = require('electron-unhandled');
const i18n = require('i18next');

const errorLog = require('./errorLog');
const menu = require('./menu');
const configStore = require('./configStore');

require('./i18n');

const { app } = electron;
const { BrowserWindow } = electron;

// https://github.com/electron/electron/issues/18397
app.allowRendererProcessReuse = true;

unhandled({
  showDialog: true,
  // Route through the hooked console.error so uncaught main-process errors and
  // unhandled promise rejections also land in logs/error-YYYY-MM-DD.log
  logger: (error) => console.error(error),
});

app.name = 'Lossless Cut Pro';

app.on('gpu-process-crashed', (event, killed) => {
  errorLog.logMain({ category: 'gpu-process-crashed', message: 'GPU process crashed', details: { killed } });
});

// Keep a global reference of the window object, if you don't, the window will
// be closed automatically when the JavaScript object is garbage collected.
let mainWindow;

let askBeforeClose = false;
let rendererReady = false;

const openFiles = (paths) => mainWindow.webContents.send('file-opened', paths);
const openFile = (path) => openFiles([path]);

function createWindow() {
  mainWindow = new BrowserWindow({
    darkTheme: true,
    width: 800,
    height: 600,
    // Below this the bottom bar (timeline controls + menu row) can no longer fit
    // all of its buttons even in its most compact tier, also with the task queue
    // drawer open (~476px left for the bar), so the window must not go smaller.
    minWidth: 720,
    minHeight: 480,
    webPreferences: {
      enableRemoteModule: true,
      contextIsolation: false,
      nodeIntegration: true,
      // Keep the app strictly offline: disable Chromium's builtin spellchecker,
      // which may otherwise download dictionaries from Google's CDN on demand.
      spellcheck: false,
      // https://github.com/electron/electron/issues/5107
      webSecurity: !isDev,
    },
  });

  if (isDev) mainWindow.loadURL('http://localhost:3001');
  // Need to useloadFile for special characters https://github.com/mifi/lossless-cut/issues/40
  else mainWindow.loadFile('build/index.html');

  // Open the DevTools.
  // mainWindow.webContents.openDevTools()

  // Crash / unresponsive / load-failure events of the renderer are recorded in
  // logs/error-YYYY-MM-DD.log so they can be diagnosed after the fact.
  mainWindow.webContents.on('render-process-gone', (event, details) => {
    errorLog.logMain({ category: 'render-process-gone', message: 'Renderer process is gone', details });
  });
  mainWindow.webContents.on('unresponsive', () => {
    errorLog.logMain({ level: 'warn', category: 'unresponsive', message: 'Window became unresponsive' });
  });
  mainWindow.webContents.on('responsive', () => {
    errorLog.logMain({ level: 'info', category: 'responsive', message: 'Window became responsive again' });
  });
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    errorLog.logMain({
      category: 'did-fail-load',
      message: 'Page failed to load',
      details: { errorCode, errorDescription, validatedURL, isMainFrame },
    });
  });

  // Emitted when the window is closed.
  mainWindow.on('closed', () => {
    // Dereference the window object, usually you would store windows
    // in an array if your app supports multi windows, this is the time
    // when you should delete the corresponding element.
    mainWindow = null;
  });

  // https://stackoverflow.com/questions/39574636/prompt-to-save-quit-before-closing-window/47434365
  mainWindow.on('close', (e) => {
    if (!askBeforeClose) return;

    const choice = electron.dialog.showMessageBoxSync(mainWindow, {
      type: 'question',
      buttons: [i18n.t('Yes'), i18n.t('No')],
      title: i18n.t('Confirm quit'),
      message: i18n.t('Are you sure you want to quit?'),
    });
    if (choice === 1) {
      e.preventDefault();
    }
  });
}

function updateMenu() {
  menu(app, mainWindow);
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', async () => {
  // Resolve the log folder, drop files older than 30 days and write the
  // session-start marker before anything else can fail.
  errorLog.init();

  // https://github.com/electron/electron/issues/23757
  // https://github.com/electron/electron/pull/28489
  // TODO I think this can be removed when we are on electron 12 or 14
  if (isDev) {
    electron.protocol.registerFileProtocol('file', (request, callback) => {
      const pathname = decodeURIComponent(request.url.replace('file:///', ''));
      callback(pathname);
    });
  }

  await configStore.init();

  createWindow();
  updateMenu();
});

// Quit when all windows are closed.
app.on('window-all-closed', () => {
  app.quit();
});

app.on('will-quit', () => {
  errorLog.logMain({ level: 'info', category: 'session-end', message: 'App quitting' });
});

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (mainWindow === null) {
    createWindow();
  }
});

let openFileInitial;

electron.ipcMain.on('renderer-ready', () => {
  rendererReady = true;
  const ignoreFirstArgs = isDev ? 2 : 1;
  // production: First arg is the LosslessCut executable
  // dev: First 2 args are electron and the electron.js

  // https://github.com/electron/electron/issues/3657
  // https://github.com/mifi/lossless-cut/issues/357
  // https://github.com/mifi/lossless-cut/issues/639
  // https://github.com/mifi/lossless-cut/issues/591
  const filesToOpen = process.argv.length > ignoreFirstArgs
    ? process.argv.slice(ignoreFirstArgs).filter((arg) => arg && !arg.startsWith('-'))
    : [];

  if (filesToOpen.length > 0) openFiles(filesToOpen);
  else if (openFileInitial) openFile(openFileInitial);
});

// Mac OS open with LosslessCut
app.on('open-file', (event, path) => {
  if (rendererReady) openFile(path);
  else openFileInitial = path;
});

electron.ipcMain.on('log-error', (e, payload) => {
  errorLog.logRenderer(payload);
});

electron.ipcMain.on('setAskBeforeClose', (e, val) => {
  askBeforeClose = val;
});

electron.ipcMain.on('setLanguage', (e, language) => {
  i18n.changeLanguage(language).then(() => updateMenu()).catch(console.error);
});

function focusWindow() {
  try {
    app.focus({ steal: true });
  } catch (err) {
    console.error('Failed to focus window', err);
  }
}

module.exports = { focusWindow };
