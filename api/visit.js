function supabaseBase() {
  // Keep only the origin so a URL like ".../rest/v1/" can't cause a doubled path
  return new URL(String(process.env.SUPABASE_URL || '').trim()).origin;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const ip =
      (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
      req.headers['x-real-ip'] ||
      req.socket?.remoteAddress ||
      'unknown';
    const userAgent = String(req.headers['user-agent'] || '').slice(0, 500);

    const response = await fetch(`${supabaseBase()}/rest/v1/visitors`, {
      method: 'POST',
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({ ip_address: ip, user_agent: userAgent })
    });

    if (!response.ok) {
      console.error('Visit API: Supabase insert failed', response.status, await response.text());
      return res.status(500).json({ error: 'Could not save visit.' });
    }
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.error('Visit API error:', error);
    return res.status(500).json({ error: 'Server error.' });
  }
}
