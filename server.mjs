import express from 'express';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'vite';
import scam from './api/scam.mjs';
import opportunities from './api/opportunities.mjs';
import account from './api/account.mjs';
import documents from './api/documents.mjs';
import profilePhoto from './api/profile-photo.mjs';
import eligibility from './api/eligibility.mjs';

const app = express();
app.use('/api/scam', scam);
app.use('/api/opportunities', opportunities);
app.use('/api/account', account);
app.use('/api/documents', documents);
app.use('/api/profile-photo', profilePhoto);
app.use('/api/eligibility', eligibility);
const server = createHttpServer(app);
const vite = await createServer({ server: { middlewareMode: true, hmr: { server } } });
app.use(vite.middlewares);
server.listen(Number(process.env.PORT || 5173), '127.0.0.1', () => {
  console.log('Check My Eligibility is running on http://127.0.0.1:' + (process.env.PORT || 5173));
});
