// .app を組み立てて起動する（macOS専用）
// 音声取得の権限はアプリ単位で付くため、npm start ではなく .app として動かす必要がある
const { execFileSync } = require('node:child_process');
const path = require('node:path');

// 途中で黙って終わったときに、成功と見分けられるようにする
let done = false;
process.on('exit', (code) => {
  if (!done && code === 0) { console.error('組み立てが途中で止まりました。Node:', process.version); process.exitCode = 1; }
});

(async () => {
  const { packager } = await import('@electron/packager');
  const [dir] = await packager({
    dir: __dirname,
    out: path.join(__dirname, 'dist'),
    overwrite: true,
    platform: 'darwin',
    arch: process.arch,
    appBundleId: 'local.sonic-visuals',
    icon: path.join(__dirname, 'icon.icns'), // 元の絵は icon.svg
    ignore: [/^\/dist($|\/)/, /^\/old_sonic-visuals($|\/)/, /^\/visual-samples\.html$/, /^\/icon-ideas($|\/)/, /^\/icon\.(svg|icns)$/],
    extendInfo: {
      NSAudioCaptureUsageDescription: 'Sonic Piの音に映像を反応させるために使います。',
    },
  });
  const app = path.join(dir, 'Sonic Visuals.app');
  if (process.platform !== 'darwin') done = true;
  if (process.platform !== 'darwin') return console.log('作成:', app);
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' });
  execFileSync('open', [app]);
  done = true;
  console.log('起動しました:', app);
})().catch((e) => { console.error(e); process.exit(1); });
