// Capture the four screenshots listed in shots.json: serve game/ locally,
// render each ?shot= scene in headless Chrome at 1280x820, and save JPEGs
// into screenshots/. Run: node tools/capture.mjs
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const entry = join(dirname(fileURLToPath(import.meta.url)), '..');
const shots = JSON.parse(readFileSync(join(entry, 'shots.json'), 'utf8'));
const chrome = join(
  homedir(),
  '.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',
);
if (!existsSync(chrome)) {
  console.error(`headless chrome not found at ${chrome}`);
  process.exit(1);
}

const port = 8931;
const server = spawn('node', [join(entry, 'serve.ts')], {
  env: { ...process.env, PORT: String(port) },
  stdio: ['ignore', 'pipe', 'inherit'],
});
await new Promise((resolve) => server.stdout.once('data', resolve));

try {
  for (const shot of shots) {
    const png = `/tmp/double-take-${shot.name}.png`;
    execFileSync(chrome, [
      '--no-sandbox',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1280,820',
      '--virtual-time-budget=5000',
      `--screenshot=${png}`,
      `http://localhost:${port}/${shot.query}`,
    ], { stdio: 'pipe' });
    const jpg = join(entry, 'screenshots', shot.name);
    const report = execFileSync('python3', ['-c', `
from PIL import Image
import os, sys
img = Image.open(sys.argv[1]).convert('RGB')
img.save(sys.argv[2], 'JPEG', quality=87)
print(f"{sys.argv[2]}: {img.width}x{img.height}, {os.path.getsize(sys.argv[2])} bytes")
`, png, jpg], { encoding: 'utf8' });
    process.stdout.write(report);
  }
} finally {
  server.kill();
}
