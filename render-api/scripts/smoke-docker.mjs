import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright';

const ffmpeg = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
if (ffmpeg.status !== 0) {
  console.error('ffmpeg is not available');
  process.exit(1);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 320, height: 180 } });
await page.setContent('<html><body><h1>ok</h1></body></html>');
await page.screenshot({ type: 'png' });
await browser.close();

console.log('Docker smoke passed: ffmpeg and Chromium are available');
