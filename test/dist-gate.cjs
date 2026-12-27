// Regression gate: built dist must be pixel-identical to the v3-p6 baselines
// on both views (14 pages x 2 = 28 screenshots at 0% tolerance).
// Usage: node test/dist-gate.cjs [--desktop <baselineDir>] [--mobile <baselineDir>]
// Baselines default to %TEMP%\opencode\uicomp\v3-p6-{desktop,mobile}; they are
// never auto-regenerated (they are the reference). Re-capture them from the
// source server with scripts/pt-verify/shots.cjs if they go missing.
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PT_DIR = path.resolve(__dirname, '..');
const VERIFY = path.resolve(__dirname, '..', '..', '..', 'scripts', 'pt-verify');
const BASE = 'http://localhost:8124';

function arg(name, dflt) {
  const i = process.argv.indexOf('--' + name);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : dflt;
}

const baselines = {
  desktop: arg('desktop', path.join(os.tmpdir(), 'opencode', 'uicomp', 'v3-p6-desktop')),
  mobile: arg('mobile', path.join(os.tmpdir(), 'opencode', 'uicomp', 'v3-p6-mobile')),
};

async function reachable() {
  try {
    const r = await fetch(BASE + '/home.html', { signal: AbortSignal.timeout(3000) });
    return r.ok;
  } catch { return false; }
}

function run(cmd, args) {
  return spawnSync(cmd, args, { stdio: 'inherit', cwd: PT_DIR }).status === 0;
}

(async () => {
  for (const [view, dir] of Object.entries(baselines)) {
    const n = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.png')).length : 0;
    if (n !== 14) {
      console.error(`FAIL: ${view} baseline missing/incomplete at ${dir} (${n}/14 pngs)`);
      process.exit(1);
    }
  }

  if (!fs.existsSync(path.join(PT_DIR, 'dist', 'index.html'))) {
    console.log('dist missing — building…');
    if (!run('npm', ['run', 'build'])) process.exit(1);
  }

  let server = null;
  if (!(await reachable())) {
    console.log('starting vite preview on :8124…');
    server = spawn('npm.cmd', ['run', 'preview'], { cwd: PT_DIR, stdio: 'ignore', shell: true });
    for (let i = 0; i < 60 && !(await reachable()); i++) {
      await new Promise((r) => setTimeout(r, 500));
    }
    if (!(await reachable())) {
      console.error('FAIL: vite preview did not come up on ' + BASE);
      spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
      process.exit(1);
    }
  }

  const outRoot = path.join(os.tmpdir(), 'opencode', 'uicomp');
  let failed = false;
  for (const view of ['desktop', 'mobile']) {
    const shots = run('node', [path.join(VERIFY, 'shots.cjs'), '--view', view,
      '--base', BASE, '--out', path.join(outRoot, 'dist-gate-' + view)]);
    const diff = shots && run('node', [path.join(VERIFY, 'diff.cjs'), '--a', baselines[view],
      '--b', path.join(outRoot, 'dist-gate-' + view), '--max-pct', '0']);
    if (!diff) { failed = true; console.error(`FAIL: ${view} gate`); }
  }

  if (server) {
    // npm.cmd -> node -> vite: kill the whole tree so the port is freed.
    spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  }

  console.log(failed ? 'DIST-GATE FAILED' : 'DIST-GATE OK (28/28 identical)');
  process.exit(failed ? 1 : 0);
})();