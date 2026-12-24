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

// 9:16 の縦長。メニューバーとDockを除いた領域に収まる最大の高さで、中央に置く
function videoBounds() {
  const d = screen.getPrimaryDisplay(), a = d.workArea;
  const height = Math.min(a.height, Math.floor(a.width * 16 / 9));
  const width = Math.round(height * 9 / 16);
  return {
    x: a.x + Math.floor((a.width - width) / 2), y: a.y + Math.floor((a.height - height) / 2),
    width, height, scale: d.scaleFactor,
  };
}

// Sonic Piの配置と録画範囲の設定に使う
function logBounds({ x, y, width, height, scale }) {
  const px = (v) => Math.round(v * scale);
  console.log([
    `映像ウィンドウ: x=${x} y=${y} 幅=${width} 高さ=${height}（ポイント）`,
    `録画範囲: x=${px(x)} y=${px(y)} 幅=${px(width)} 高さ=${px(height)}（ピクセル。画面の倍率 ${scale}）`,
    'Sonic Piを合わせるコマンド:',
    `  osascript -e 'tell application "System Events" to tell process "Sonic Pi"' -e 'set position of window 1 to {${x}, ${y}}' -e 'set size of window 1 to {${width}, ${height}}' -e 'get {position, size} of window 1' -e 'end tell'`,
  ].join('\n'));
}

app.whenReady().then(async () => {
  // scenes/*.js を置くだけで映像が増える
  const scenes = fs.readdirSync(DIR).filter((f) => f.endsWith('.js')).sort().map((f) => path.basename(f, '.js'));

  // Macで鳴っている音を取り込む。映像側は自分の画面を渡し、画面収録を避ける
  session.defaultSession.setDisplayMediaRequestHandler((req, cb) => cb({ video: req.frame, audio: 'loopback' }));

  const { scale, ...bounds } = videoBounds();
  const win = new BrowserWindow({
    ...bounds,
    frame: false, hasShadow: false, roundedCorners: false, resizable: false,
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
  logBounds(videoBounds());

  // Dockの表示切り替えや解像度の変更に合わせて置き直す
  screen.on('display-metrics-changed', () => {
    if (win.isDestroyed()) return;
    const b = videoBounds();
    const { x, y, width, height } = win.getBounds();
    if (b.x === x && b.y === y && b.width === width && b.height === height) return;
    win.setBounds({ x: b.x, y: b.y, width: b.width, height: b.height });
    logBounds(b);
  });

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
    if (address === '/moon') send('moon', args); // 膨らむ大きさ、縮む深さ、速さ
    if (address === '/kick') { // 強さ（0〜1）は省略できる
      const power = args.length ? Number(args[0]) : 1;
      if (Number.isFinite(power)) send('kick', Math.min(1, Math.max(0, power)));
    }
  }, (e) => send('notice', `ポート${PORT}を開けません: ${e.code}`));

  scenes.slice(0, 9).forEach((s, i) => globalShortcut.register(`Control+Alt+${i + 1}`, () => send('scene', s)));
  globalShortcut.register('Control+Alt+Q', () => app.quit());
});
app.on('window-all-closed', () => app.quit());
