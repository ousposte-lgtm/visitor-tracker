// Vercel Node.js Function: returns visitor records to the authenticated admin.
import { timingSafeEqual } from 'node:crypto';

export default async function handler(request, response) {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const headers = request.headers || {};

  // Node.js Vercel functions expose headers as a plain object.
  // The Headers.get branch also makes this helper safe for Web Request objects.
  function readHeader(name) {
    if (typeof headers.get === 'function') {
      return headers.get(name);
    }
    const value = headers[name.toLowerCase()];
    return Array.isArray(value) ? value[0] : value;
  }

  const configuredPassword = process.env.ADMIN_PASSWORD;
  const suppliedPassword = String(readHeader('x-admin-password') || '');

  if (!configuredPassword) {
    console.error('Visitors API: ADMIN_PASSWORD is not configured.');
    return response.status(500).json({ error: 'Admin password is not configured' });
  }

  const expected = Buffer.from(configuredPassword);
  const supplied = Buffer.from(suppliedPassword);
  const passwordMatches =
    expected.length === supplied.length &&
    timingSafeEqual(expected, supplied);

  if (!passwordMatches) {
    return response.status(401).json({ error: 'Unauthorized' });
  }

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error('Visitors API: Supabase environment variables are missing.');
    return response.status(500).json({ error: 'Database is not configured' });
  }

  try {
    const dbResponse = await fetch(
      `${supabaseUrl}/rest/v1/visitors?select=created_at,ip_address,user_agent&order=created_at.desc&limit=500`,
      {
        method: 'GET',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`
        },
        cache: 'no-store'
      }
    );

    if (!dbResponse.ok) {
      const details = await dbResponse.text().catch(() => '');
      console.error('Visitors API: Supabase query failed:', dbResponse.status, details);
      return response.status(500).json({ error: 'Database query failed' });
    }

    const visitors = await dbResponse.json();
    response.setHeader('Cache-Control', 'no-store, max-age=0');
    return response.status(200).json(visitors);
  } catch (error) {
    console.error('Visitors API error:', error);
    return response.status(500).json({ error: 'Internal server error' });
  }
}
