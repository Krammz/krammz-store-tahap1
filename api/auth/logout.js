module.exports = (req, res) => {
  res.writeHead(302, {
    Location: '/',
    'Set-Cookie': 'krammz_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'
  });
  res.end();
};
