const express = require('express');
const rateLimit = require('express-rate-limit');
const { User } = require('../models');
const { authenticateJwt } = require('../middleware/auth-jwt');
const { asyncHandler } = require('../middleware/async-handler');

const router = express.Router();

// Fields a client may set when creating or updating a user. `id`, `password`
// hashing, timestamps and ownership are never taken from arbitrary input.
const WRITABLE_FIELDS = [
  'designation', 'firstName', 'lastName', 'emailAddress',
  'affiliation', 'areasOfInterest', 'homepage'
];

function pickWritable(body) {
  return WRITABLE_FIELDS.reduce((acc, field) => {
    if (body[field] !== undefined) acc[field] = body[field];
    return acc;
  }, {});
}

const signupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20
});

function validationErrors(error) {
  if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
    return error.errors.map(err => err.message);
  }
  return null;
}

// Return the authenticated user's own profile.
router.get('/users', authenticateJwt, asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.currentUser.id, {
    attributes: { exclude: ['password', 'createdAt', 'updatedAt'] }
  });
  res.json(user);
}));

// Create a user (sign up).
router.post('/users', signupLimiter, asyncHandler(async (req, res) => {
  const safe = pickWritable(req.body);
  // The password is intentionally outside the allowlist shape above; take it
  // explicitly so the model's hashing hook runs, and never echo it back.
  if (typeof req.body.password === 'string') {
    safe.password = req.body.password;
  }

  try {
    await User.create(safe);
    res.status(201).location('/').end();
  } catch (error) {
    const errors = validationErrors(error);
    if (errors) return res.status(400).json({ errors });
    throw error;
  }
}));

// Update the authenticated user's own profile.
router.put('/users/:id', authenticateJwt, asyncHandler(async (req, res) => {
  const authenticatedUser = req.currentUser;

  if (parseInt(req.params.id, 10) !== authenticatedUser.id) {
    return res.status(403).json({ message: 'You are not authorized to update this user' });
  }

  const updates = pickWritable(req.body);
  if (typeof req.body.password === 'string' && req.body.password.trim() !== '') {
    updates.password = req.body.password;
  }

  try {
    await authenticatedUser.update(updates);
    res.status(204).end();
  } catch (error) {
    const errors = validationErrors(error);
    if (errors) return res.status(400).json({ errors });
    throw error;
  }
}));

module.exports = router;
