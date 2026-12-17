import { Router } from 'express';
import { Issue, Project } from '../models.js';
import { HttpError } from '../middleware.js';

const router = Router();

async function ownedIssue(id, userId) {
  const issue = await Issue.findById(id);
  if (!issue || !(await Project.exists({ _id: issue.project, owner: userId }))) throw new HttpError(404, 'Not found');
  return issue;
}

router.get('/:id', async (req, res) => res.json(await ownedIssue(req.params.id, req.userId)));

router.patch('/:id', async (req, res) => {
  const status = req.body?.status;
  if (!['open', 'resolved'].includes(status)) throw new HttpError(400, 'Status must be open or resolved');
  const issue = await ownedIssue(req.params.id, req.userId);
  issue.status = status;
  res.json(await issue.save());
});

export default router;
