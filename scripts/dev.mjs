import { spawn } from 'node:child_process';

const port = Number(process.env.PORT || 5173);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Set PORT to a whole number between 1 and 65535.');
  process.exit(1);
}

const address = 'http://127.0.0.1:' + port;
try {
  const response = await fetch(address + '/__cme_dev', { redirect: 'manual', signal: AbortSignal.timeout(2000) });
  if (response.ok && await response.text() === 'check-my-eligibility-dev') {
    console.log('Check My Eligibility is already running at ' + address);
    process.exit(0);
  }
  console.error('Port ' + port + ' is in use by another service. Set PORT to a free port or stop that service.');
  process.exit(1);
} catch (error) {
  if (error.cause?.code !== 'ECONNREFUSED') {
    console.error('Could not check port ' + port + '. Set PORT to a free port or check the running service.');
    process.exit(1);
  }
}

const watch = process.platform === 'win32'
  ? ['server.mjs', 'vite.config.js', 'account-access.mjs', 'api', 'db', 'integrations',
    'src/personalized-eligibility.js', 'src/profile-fields.js'].map(path => '--watch-path=' + path)
  : ['--watch'];
const watcher = spawn(process.execPath, [...watch, '--env-file-if-exists=.env', 'server.mjs'], { stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => watcher.kill(signal));
watcher.on('error', error => {
  console.error('Could not start the development server:', error.message);
  process.exitCode = 1;
});
watcher.on('exit', code => { process.exitCode = code ?? 0; });
