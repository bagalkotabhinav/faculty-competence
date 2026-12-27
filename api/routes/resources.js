// api/routes/resources.js
const express = require('express');
const router = express.Router();
const { authenticateJwt } = require('../middleware/auth-jwt');
const { asyncHandler } = require('../middleware/async-handler');
const db = require('../models');

const resources = {
  courses: db.Course,
  events: db.Event,
  journals: db.Journal,
  conferences: db.Conference,
  books: db.Book,
  patents: db.Patent,
};

// Allowlisted fields per resource — ONLY these can be written
const allowedFields = {
  courses: ['title', 'description', 'estimatedTime', 'materialsNeeded'],
  events: ['title', 'description', 'eventType', 'participationType', 'eventDate', 'location'],
  journals: ['title', 'authors', 'publicationDate', 'journal', 'volume', 'issue', 'pages', 'publisher'],
  conferences: ['title', 'authors', 'publicationDate', 'conference', 'volume', 'issue', 'pages'],
  books: ['title', 'authors', 'publicationDate', 'volume', 'pages'],
  patents: ['title', 'inventors', 'publicationDate', 'patentOffice', 'patentNumber', 'applicationNumber'],
};

function pickFields(type, body) {
  const fields = allowedFields[type] || [];
  return Object.fromEntries(
    Object.entries(body).filter(([k]) => fields.includes(k))
  );
}

// Translate a Sequelize validation error into a 400 response; returns true if
// it handled the error, false if the caller should rethrow.
function sendValidationErrors(res, error) {
  if (error.name === 'SequelizeValidationError') {
    res.status(400).json({ errors: error.errors.map(e => e.message) });
    return true;
  }
  return false;
}

// Resolve :type to its model once for every route, rejecting unknown types,
// so individual handlers don't each repeat the lookup.
router.param('type', (req, res, next, type) => {
  const Model = resources[type];
  if (!Model) return res.status(404).json({ message: 'Invalid resource type' });
  req.Model = Model;
  next();
});

/* GET ALL — own records only */
router.get('/resources/:type', authenticateJwt, asyncHandler(async (req, res) => {
  const items = await req.Model.findAll({ where: { userid: req.currentUser.id } });
  res.json(items);
}));

/* GET ONE — own record only */
router.get('/resources/:type/:id', authenticateJwt, asyncHandler(async (req, res) => {
  const item = await req.Model.findOne({
    where: { id: req.params.id, userid: req.currentUser.id }
  });
  if (!item) return res.status(404).json({ message: 'Not found' });

  res.json(item);
}));

/* CREATE — userid always comes from the JWT, not the body */
router.post('/resources/:type', authenticateJwt, asyncHandler(async (req, res) => {
  const safe = pickFields(req.params.type, req.body);

  try {
    const newItem = await req.Model.create({ ...safe, userid: req.currentUser.id });
    res.status(201).location(`/resources/${req.params.type}/${newItem.id}`).end();
  } catch (error) {
    if (sendValidationErrors(res, error)) return;
    throw error;
  }
}));

/* UPDATE — strip to allowlist, then verify ownership */
router.put('/resources/:type/:id', authenticateJwt, asyncHandler(async (req, res) => {
  const item = await req.Model.findOne({
    where: { id: req.params.id, userid: req.currentUser.id }
  });
  if (!item) return res.status(404).json({ message: 'Not found' });

  const safe = pickFields(req.params.type, req.body);

  try {
    await item.update(safe);
    res.status(204).end();
  } catch (error) {
    if (sendValidationErrors(res, error)) return;
    throw error;
  }
}));

/* DELETE — own record only */
router.delete('/resources/:type/:id', authenticateJwt, asyncHandler(async (req, res) => {
  const item = await req.Model.findOne({
    where: { id: req.params.id, userid: req.currentUser.id }
  });
  if (!item) return res.status(404).json({ message: 'Not found' });

  await item.destroy();
  res.status(204).end();
}));

module.exports = router;
