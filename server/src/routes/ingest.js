import { Router } from 'express';
import { Project, Issue } from '../models.js';
import { HttpError, text } from '../middleware.js';
import { fingerprint, sha256 } from '../fingerprint.js';

const router = Router();

router.post('/', async (req, res) => {
  const key = req.headers['x-api-key'];
  const project = key && (await Project.findOne({ keyHash: sha256(key) }));
  if (!project) throw new HttpError(401, 'Invalid API key');

  const name = text(req.body?.name, 'name', 100);
  const message = text(req.body?.message, 'message', 1000);
  const stack = req.body.stack ? text(req.body.stack, 'stack', 10000) : '';

  const at = new Date();
  const filter = { project: project._id, fingerprint: fingerprint({ name, message, stack }) };
  const update = {
    $setOnInsert: { name, message },
    $set: { status: 'open', lastSeen: at }, // a resolved issue reopens
    $inc: { count: 1 },
    $push: { events: { $each: [{ message, stack, at }], $slice: -10 } },
  };
  const save = () => Issue.findOneAndUpdate(filter, update, { upsert: true, new: true });
  // Two first-time requests can race; the loser retries and updates instead.
  const issue = await save().catch((err) => (err.code === 11000 ? save() : Promise.reject(err)));

  res.status(202).json({ issueId: issue.id, count: issue.count });
});

export default router;
