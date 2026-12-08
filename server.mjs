import express from 'express';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'vite';
import scam from './api/scam.mjs';
import opportunities from './api/opportunities.mjs';
import account from './api/account.mjs';
import documents from './api/documents.mjs';
import profilePhoto from './api/profile-photo.mjs';
import eligibility from './api/eligibility.mjs';
import locations from './api/locations.mjs';

const app = express();
app.get('/__cme_dev', (req, res) => res.type('text').send('check-my-eligibility-dev'));
app.use('/api/scam', scam);
app.use('/api/opportunities', opportunities);
app.use('/api/account', account);
app.use('/api/documents', documents);
app.use('/api/profile-photo', profilePhoto);
app.use('/api/eligibility', eligibility);
app.use('/api/locations', locations);
const server = createHttpServer(app);
const vite = await createServer({
  // Loading the config directly keeps Node's watcher off Vite's temporary bundles.
  configLoader: 'native',
  server: { middlewareMode: true, hmr: { server } }
});
app.use(vite.middlewares);
const port = Number(process.env.PORT || 5173);
server.on('error', async error => {
  if (error.code !== 'EADDRINUSE') throw error;
  console.error('Port ' + port + ' became occupied before the server could start. Run npm run dev again or set PORT to a free port.');
  await vite.close();
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log('Check My Eligibility is running on http://127.0.0.1:' + port);
});
