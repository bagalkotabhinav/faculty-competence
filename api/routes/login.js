const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { User } = require('../models');
const { asyncHandler } = require('../middleware/async-handler');
const runtime = require('../config/runtime');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20
});

// A valid hash of a random value, compared against when no user is found, so
// that a missing account and a wrong password take the same amount of time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user-placeholder', 10);

/**
 * POST /login
 *
 * Authenticate a user by email + password and issue a JWT.
 *
 * Request body:  { "emailAddress": "...", "password": "..." }
 * Response 200:  { "user": { ...safe user fields }, "token": "<jwt>" }
 *
 * Unexpected errors propagate to the global error handler in app.js.
 */
router.post('/login', loginLimiter, asyncHandler(async (req, res) => {
  const { emailAddress, password } = req.body;

  if (!emailAddress || !password) {
    return res.status(400).json({ message: 'Email address and password are required' });
  }

  const user = await User.findOne({ where: { emailAddress } });

  // Verify the password even when the user is missing, using a throwaway hash,
  // so the response time does not reveal whether the email exists.
  const hash = user ? user.password : DUMMY_HASH;
  const isValid = await bcrypt.compare(password, hash);

  if (!user || !isValid) {
    // Do not reveal which part was incorrect.
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { sub: user.id, email: user.emailAddress },
    runtime.jwtSecret,
    { expiresIn: '1h' }
  );

  res.json({
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      emailAddress: user.emailAddress,
      designation: user.designation,
      affiliation: user.affiliation,
      homepage: user.homepage,
      areasOfInterest: user.areasOfInterest
    },
    token
  });
}));

module.exports = router;
