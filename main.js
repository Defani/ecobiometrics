// Pembungkus desktop opsional (Electron). Aplikasi utama tetap berupa index.html statis.
const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1480, height: 920, minWidth: 1000, minHeight: 640,
    title: 'Biomet Indeks', backgroundColor: '#222222', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  // tautan http(s) (DOI, atribusi OpenStreetMap) dibuka di peramban bawaan, bukan di jendela aplikasi
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' } });
  win.webContents.on('will-navigate', (e, url) => { if (/^https?:/i.test(url)) { e.preventDefault(); shell.openExternal(url) } });
  win.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
