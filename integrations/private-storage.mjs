function settings() {
  const url = URL.parse(process.env.SUPABASE_URL ?? '');
  const bucket = process.env.SUPABASE_STORAGE_BUCKET;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || url.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/.test(url.hostname) ||
      url.port || url.username || url.password || !/^[a-zA-Z0-9_-]+$/.test(bucket ?? '') ||
      !key || !key.startsWith('sb_secret_')) return null;
  return { url, bucket, key };
}

export const storageConfigured = () => Boolean(settings());

export async function privateStorage() {
  const config = settings();
  if (!config) throw new Error('Storage configuration missing');
  const { url, bucket, key } = config;
  const bucketPath = encodeURIComponent(bucket);
  const headers = { apikey: key };
  const request = (path, options = {}) => fetch(new URL('/storage/v1/' + path, url), {
    ...options, headers: { ...headers, ...options.headers }, redirect: 'error', signal: AbortSignal.timeout(12000)
  });
  const response = await request('bucket/' + bucketPath);
  if (!response.ok || (await response.json()).public !== false) throw new Error('Storage is unavailable or bucket is public');
  const objectPath = path => bucketPath + '/' + path.split('/').map(encodeURIComponent).join('/');
  return {
    async upload(path, data, type) {
      const result = await request('object/' + objectPath(path), {
        method: 'POST', body: data, headers: { 'Content-Type': type, 'x-upsert': 'false', 'Cache-Control': 'no-store' }
      });
      if (!result.ok) throw new Error('Storage upload failed');
    },
    async download(path) {
      const result = await request('object/authenticated/' + objectPath(path));
      if (!result.ok) throw new Error('Storage download failed');
      return Buffer.from(await result.arrayBuffer());
    },
    async remove(path) {
      const result = await request('object/' + bucketPath, { method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: [path] })
      });
      if (!result.ok) throw new Error('Storage delete failed');
    }
  };
}
