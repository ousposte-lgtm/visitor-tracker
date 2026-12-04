import { ipAddress } from '@vercel/functions';

export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Method not allowed' });
  const ip = ipAddress(request) || 'Unknown';
  const ua = String(request.headers['user-agent'] || 'Unknown').slice(0, 500);
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return response.status(500).json({ error: 'Database is not configured' });

  const result = await fetch(`${url}/rest/v1/visitors`, {
    method: 'POST',
    headers: {
      'apikey': key,
      'Authorization': `Bearer ${key}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify({ ip_address: ip, user_agent: ua })
  });
  if (!result.ok) return response.status(500).json({ error: 'Could not save visit' });
  return response.status(204).end();
}