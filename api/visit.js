// Vercel Node.js Function: records one visit.
export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return response.status(405).json({ error: 'Method not allowed' });
  }

  const headers = request.headers || {};

  // Supports both Node.js IncomingMessage headers (plain object)
  // and Web Request Headers (Headers.get), avoiding headers.get errors.
  function readHeader(name) {
    if (typeof headers.get === 'function') {
      return headers.get(name);
    }
    const value = headers[name.toLowerCase()];
    return Array.isArray(value) ? value[0] : value;
  }

  const forwardedFor = readHeader('x-forwarded-for');
  const ip =
    (typeof forwardedFor === 'string' ? forwardedFor.split(',')[0].trim() : '') ||
    readHeader('x-real-ip') ||
    request.socket?.remoteAddress ||
    'Unknown';

  const userAgent = String(readHeader('user-agent') || 'Unknown').slice(0, 500);

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error('Visit API: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing.');
    return response.status(500).json({ error: 'Database is not configured' });
  }

  try {
    const dbResponse = await fetch(`${supabaseUrl}/rest/v1/visitors`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        ip_address: String(ip).slice(0, 100),
        user_agent: userAgent
      })
    });

    if (!dbResponse.ok) {
      const details = await dbResponse.text().catch(() => '');
      console.error('Visit API: Supabase insert failed:', dbResponse.status, details);
      return response.status(500).json({ error: 'Could not save visit' });
    }

    return response.status(204).end();
  } catch (error) {
    console.error('Visit API error:', error);
    return response.status(500).json({ error: 'Internal server error' });
  }
}
