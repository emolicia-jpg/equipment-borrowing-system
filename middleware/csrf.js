const crypto = require('crypto');

function generateCsrfToken(req, res, next) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }

  res.locals.csrfToken = req.session.csrfToken;
  next();
}

function verifyCsrfToken(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const sessionToken = req.session?.csrfToken;
  const submittedToken = req.body?._csrf;

  if (!sessionToken || !submittedToken) {
    return res.status(403).send('Invalid or missing CSRF token.');
  }

  const sessionBuffer = Buffer.from(sessionToken);
  const submittedBuffer = Buffer.from(submittedToken);

  if (
    sessionBuffer.length !== submittedBuffer.length ||
    !crypto.timingSafeEqual(sessionBuffer, submittedBuffer)
  ) {
    return res.status(403).send('Invalid or missing CSRF token.');
  }

  next();
}

module.exports = {
  generateCsrfToken,
  verifyCsrfToken
};