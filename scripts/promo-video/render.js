// Renders scene.html to numbered JPEG frames. Usage:
//   node render.js <outDir> preview 1,5.5,8   -> only those times
//   node render.js <outDir> full [-] [portrait] -> every frame at 30fps (25s); add 'portrait' as 4th arg for the phone cut
// Then: ffmpeg -framerate 30 -i <outDir>/%04d.jpg -i <audio-source.mp4> -map 0:v -map 1:a -c:v libx264 -crf 20 -pix_fmt yuv420p -movflags +faststart -c:a copy -shortest out.mp4
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const [out, mode, list, orient] = process.argv.slice(2);
  const portrait = orient === 'portrait';
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: portrait ? { width: 720, height: 1280 } : { width: 1280, height: 720 } });
  p.on('pageerror', (e) => console.error('PAGEERR', e.message));
  await p.goto('file://' + path.join(__dirname, 'scene.html') + (portrait ? '?p=1' : ''));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  const times = mode === 'preview' ? list.split(',').map(Number) : Array.from({ length: 750 }, (_, i) => i / 30);
  for (let i = 0; i < times.length; i++) {
    await p.evaluate((t) => window.renderFrame(t), times[i]);
    const name = mode === 'preview' ? `t${String(times[i]).replace('.', '_')}.jpg` : `${String(i + 1).padStart(4, '0')}.jpg`;
    await p.screenshot({ path: path.join(out, name), type: 'jpeg', quality: 93 });
    if (mode === 'full' && i % 60 === 0) console.log('frame', i);
  }
  await b.close();
})();
