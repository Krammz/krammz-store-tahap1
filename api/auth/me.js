const { readSession } = require('./_lib');
module.exports = (req, res) => {
  const user = readSession(req);
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(user ? { loggedIn: true, user } : { loggedIn: false }));
};
