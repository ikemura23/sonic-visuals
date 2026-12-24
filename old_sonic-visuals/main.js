const { app, BrowserWindow, globalShortcut, screen, session } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const osc = require('./osc');

const PORT = 41234;
const DEMO = process.argv.includes('--demo');
const DIR = path.join(__dirname, 'scenes');

app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
if (!app.requestSingleInstanceLock()) app.quit();

app.whenReady().then(async () => {
  // scenes/*.frag を置くだけで映像が増える
  const scenes = fs.readdirSync(DIR).filter((f) => f.endsWith('.frag')).sort()
    .map((f) => ({ name: path.basename(f, '.frag'), src: fs.readFileSync(path.join(DIR, f), 'utf8') }));

  // Macで鳴っている音を取り込む。映像側は自分の画面を渡し、画面収録を避ける
  session.defaultSession.setDisplayMediaRequestHandler((req, cb) => cb({ video: req.frame, audio: 'loopback' }));

  const win = new BrowserWindow({
    ...screen.getPrimaryDisplay().bounds,
    frame: false, hasShadow: false, roundedCorners: false, resizable: false, enableLargerThanScreen: true,
    backgroundColor: '#000000', show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      backgroundThrottling: false,
      autoplayPolicy: 'no-user-gesture-required',
    },
  });
  win.setIgnoreMouseEvents(true); // クリックは後ろのウィンドウへ通す
  win.on('closed', () => app.quit());
  await win.loadFile('index.html');
  win.showInactive();

  const send = (type, value) => { if (!win.isDestroyed()) win.webContents.send('msg', { type, value }); };
  send('init', { scenes, demo: DEMO });

  // 音声取得にはユーザー操作扱いの呼び出しが必要。失敗したら数秒おきに再試行
  const connect = async () => {
    if (win.isDestroyed()) return;
    const ok = await win.webContents.executeJavaScript('connectAudio()', true).catch(() => false);
    if (!ok) setTimeout(connect, 3000);
  };
  connect();
  win.webContents.on('ipc-message', (_e, ch) => { if (ch === 'audio-ended') setTimeout(connect, 1000); });

  osc.listen(PORT, ({ address, args }) => {
    if (address === '/scene') send('scene', String(args[0]));
  }, (e) => send('notice', `ポート${PORT}を開けません: ${e.code}`));

  scenes.slice(0, 9).forEach((s, i) => globalShortcut.register(`Control+Alt+${i + 1}`, () => send('scene', s.name)));
  globalShortcut.register('Control+Alt+Q', () => app.quit());
});
app.on('window-all-closed', () => app.quit());
