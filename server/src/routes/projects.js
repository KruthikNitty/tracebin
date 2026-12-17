import { Router } from 'express';
import { randomBytes } from 'node:crypto';
import { Project, Issue } from '../models.js';
import { HttpError, text } from '../middleware.js';
import { sha256 } from '../fingerprint.js';

const router = Router();

router.get('/', async (req, res) => {
  res.json(await Project.find({ owner: req.userId }).select('name').sort('createdAt'));
});

router.post('/', async (req, res) => {
  const name = text(req.body?.name, 'Project name', 60);
  const apiKey = `tb_${randomBytes(24).toString('hex')}`;
  const project = await Project.create({ owner: req.userId, name, keyHash: sha256(apiKey) });
  // The raw key is returned once; only its hash is stored.
  res.status(201).json({ _id: project.id, name, apiKey });
});

router.get('/:id/issues', async (req, res) => {
  if (!(await Project.exists({ _id: req.params.id, owner: req.userId }))) throw new HttpError(404, 'Not found');
  const filter = { project: req.params.id };
  if (['open', 'resolved'].includes(req.query.status)) filter.status = req.query.status;
  res.json(await Issue.find(filter).select('-events').sort('-lastSeen').limit(100));
});

export default router;
