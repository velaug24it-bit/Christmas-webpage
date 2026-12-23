import { app } from '../server/app.mjs';

export default function handler(req, res) {
  const urlObj = new URL(req.url, 'http://localhost');
  const vPath = urlObj.searchParams.get('__vercel_path');
  if (vPath !== null) {
    urlObj.searchParams.delete('__vercel_path');
    const qs = urlObj.searchParams.toString();
    req.url = `/api/${vPath}${qs ? `?${qs}` : ''}`;
  }
  return app(req, res);
}
