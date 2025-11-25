const { app, BrowserWindow, globalShortcut } = require('electron');
const path = require('path');

let mainWindow;
let firstShowDone = false;
let zoomFactor = 1;

const START_URL = 'https://chatgpt.com';
const SHORTCUT = 'Control+Space';
const MIN_ZOOM_FACTOR = 0.8;
const MAX_ZOOM_FACTOR = 1.6;
const ZOOM_STEP = 0.1;

// Drag handle CSS for frameless window: a slim, translucent top bar.
const DRAG_CSS = `
  body::before {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 28px;
    -webkit-app-region: drag;
    background: linear-gradient(180deg, rgba(0,0,0,0.14), rgba(0,0,0,0.03));
    z-index: 999999;
    pointer-events: auto;
  }
`;

// Create a hidden frameless window that can be toggled via global shortcut.
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 600,
    center: true,
    show: false, // start hidden, we'll show once after first load
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadURL(START_URL);
  mainWindow.webContents.setZoomFactor(zoomFactor);

  // Enable Ctrl/Cmd + +/-/0 zoom handling without a menu bar.
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;

    const modifierActive = input.control || input.meta;
    if (!modifierActive) return;

    const key = input.key;
    const code = input.code;

    const isZoomIn = key === '+' || key === '=' || code === 'NumpadAdd';
    const isZoomOut = key === '-' || key === '_' || code === 'NumpadSubtract';
    const isReset = key === '0' || key === ')' || code === 'Numpad0';

    if (!isZoomIn && !isZoomOut && !isReset) return;

    event.preventDefault();

    if (isZoomIn) {
      zoomFactor = Math.min(MAX_ZOOM_FACTOR, zoomFactor + ZOOM_STEP);
    } else if (isZoomOut) {
      zoomFactor = Math.max(MIN_ZOOM_FACTOR, zoomFactor - ZOOM_STEP);
    } else if (isReset) {
      zoomFactor = 1;
    }

    mainWindow.webContents.setZoomFactor(zoomFactor);
  });

  // Inject a draggable strip so the frameless window can be moved.
  mainWindow.webContents.on('did-finish-load', () => {
    mainWindow.webContents.setZoomFactor(zoomFactor);
    mainWindow.webContents.insertCSS(DRAG_CSS).catch((err) => {
      console.error('Konnte Drag-CSS nicht injizieren:', err);
    });
  });

  // Show once after initial load so you can log in, then let the shortcut handle visibility.
  mainWindow.once('ready-to-show', () => {
    if (!firstShowDone) {
      mainWindow.show();
      mainWindow.focus();
      firstShowDone = true;
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Toggle function used by the global shortcut.
function toggleWindow() {
  if (!mainWindow) {
    createWindow();
  }

  if (mainWindow.isVisible()) {
    mainWindow.hide();
  } else {
    mainWindow.show();
    mainWindow.focus();
  }
}

function registerGlobalShortcut() {
  const registered = globalShortcut.register(SHORTCUT, toggleWindow);
  if (!registered) {
    console.error(
      `Konnte den globalen Shortcut "${SHORTCUT}" nicht registrieren. Ist er eventuell bereits belegt?`
    );
  }
}

app.whenReady().then(() => {
  createWindow();
  registerGlobalShortcut(); // Globaler Shortcut für das Overlay

  // macOS specific: re-create a window when the dock icon is clicked.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Deregister shortcuts on quit.
app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

// On Linux/Windows close the app when all windows are closed.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
