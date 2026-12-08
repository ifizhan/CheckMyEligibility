import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  root: realpathSync(fileURLToPath(new URL('.', import.meta.url)))
});
