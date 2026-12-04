import { timingSafeEqual } from 'node:crypto';

function supabaseBase() {
  return new URL(String(process.env.SUPABASE_URL || '').trim()).origin;
}

function passwordMatches(given) {
  const expected = Buffer.from(String(process.env.ADMIN_PASSWORD || ''));
  const actual = Buffer.from(String(given || ''));
  return expected.length > 0 && expected.length === actual.length && timingSafeEqual(expected, actual);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!passwordMatches(req.headers['x-admin-password'])) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const url =
      `${supabaseBase()}/rest/v1/visitors` +
      `?select=created_at,ip_address,user_agent&order=created_at.desc&limit=500`;

    const response = await fetch(url, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }
    });

    if (!response.ok) {
      console.error('Visitors API: Supabase query failed', response.status, await response.text());
      return res.status(500).json({ error: 'Could not load visitors. Check database setup.' });
    }
    return res.status(200).json(await response.json());
  } catch (error) {
    console.error('Visitors API error:', error);
    return res.status(500).json({ error: 'Server error.' });
  }
}
