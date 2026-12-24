const { signSession, redirectUri } = require('../_lib');

module.exports = async (req, res) => {
  const fail = (code) => { res.writeHead(302, { Location: '/?error=' + code }); res.end(); };
  try {
    const url = new URL(req.url, 'https://x');
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    const cookies = Object.fromEntries((req.headers.cookie || '').split(';').map(c => {
      const i = c.indexOf('='); return i < 0 ? [c.trim(), ''] : [c.slice(0, i).trim(), c.slice(i + 1).trim()];
    }).filter(([k]) => k));
    if (!code) return fail('google_dibatalkan');
    if (!state || state !== cookies.krammz_oauth_state) return fail('state_tidak_cocok');
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) return fail('google_belum_disetting');

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri(req),
        grant_type: 'authorization_code'
      })
    });
    if (!tokenRes.ok) return fail('tukar_code_gagal');
    const tokens = await tokenRes.json();

    const userRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: 'Bearer ' + tokens.access_token }
    });
    if (!userRes.ok) return fail('ambil_profil_gagal');
    const user = await userRes.json();

    const session = signSession(user);
    res.writeHead(302, {
      Location: '/?login=google_ok',
      'Set-Cookie': [
        'krammz_session=' + session + '; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=' + (7 * 24 * 3600),
        'krammz_oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'
      ]
    });
    res.end();
  } catch (e) {
    return fail('google_error');
  }
};
