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

// Vite watches browser files itself. Node's recursive watch mode also sees
// Vite's generated node_modules/.vite files and repeatedly restarts the app.
const server = spawn(process.execPath, ['--env-file-if-exists=.env', 'server.mjs'], { stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.kill(signal));
server.on('error', error => {
  console.error('Could not start the development server:', error.message);
  process.exitCode = 1;
});
server.on('exit', code => { process.exitCode = code ?? 0; });
