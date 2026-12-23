import { spawn } from 'node:child_process';

const procs = [
  spawn(process.execPath, ['--env-file-if-exists=.env', '--watch', 'server/index.js'], {
    stdio: 'inherit',
    env: { ...process.env, PORT: process.env.PORT || '3001' },
  }),
  spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', '--host', '127.0.0.1'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  }),
];

function shutdown(code = 0) {
  for (const p of procs) {
    if (!p.killed) {
      try {
        p.kill('SIGTERM');
      } catch {}
    }
  }
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

for (const p of procs) {
  p.on('exit', (code) => {
    if (code && code !== 0) shutdown(code);
  });
}
