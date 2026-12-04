export default async function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed' });
  const password = process.env.ADMIN_PASSWORD;
  if (!password || request.headers['x-admin-password'] !== password) {
    return response.status(401).json({ error: 'Unauthorized' });
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return response.status(500).json({ error: 'Database is not configured' });

  const result = await fetch(`${url}/rest/v1/visitors?select=created_at,ip_address,user_agent&order=created_at.desc&limit=500`, {
    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
  });
  if (!result.ok) return response.status(500).json({ error: 'Database query failed' });
  return response.status(200).json(await result.json());
}