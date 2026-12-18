import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import { Op } from 'sequelize';
import { Enquiry, JobOpening } from '../models/index.js';
import { UPLOAD_DIRS } from '../middleware/upload.js';
import { badRequest, notFound, str, intIn } from '../utils/http.js';
import { audit } from '../services/audit.js';

/*
 * Careers: job openings shown on the website, and the applications sent from the Careers page.
 * Applications are stored as enquiries of type "career" (see routes/public.js), with an optional private CV.
 */

const order = [['sortOrder', 'ASC'], ['id', 'ASC']];
const STATUSES = ['new', 'in_progress', 'closed'];

function openingIn(body, { partial = false } = {}) {
  const data = {};
  if (!partial || 'title' in body) data.title = str(body.title, { required: true, max: 120, label: 'Job title' });
  if ('employmentType' in body) data.employmentType = str(body.employmentType, { max: 40, label: 'Job type' });
  if ('location' in body) data.location = str(body.location, { max: 120, label: 'Location' });
  if ('description' in body) data.description = str(body.description, { max: 3000, label: 'Description' });
  if ('isActive' in body) data.isActive = body.isActive === true || body.isActive === 'true';
  if ('sortOrder' in body) data.sortOrder = intIn(body.sortOrder === '' || body.sortOrder == null ? 0 : body.sortOrder, { min: 0, max: 9999, label: 'Order' });
  return data;
}

// ---------- Public ----------
export const publicCareerRoutes = Router();
publicCareerRoutes.get('/careers/openings', async (_req, res) => {
  res.json({ openings: await JobOpening.findAll({ where: { isActive: true }, attributes: ['id', 'title', 'employmentType', 'location', 'description'], order }) });
});

// ---------- Admin (staff) ----------
export const adminCareerRoutes = Router();

/* Applications, newest first. ?status=new|in_progress|closed, ?q= searches name, phone, email, town, role and message. */
adminCareerRoutes.get('/careers/applications', async (req, res) => {
  const where = { type: 'career' };
  if (STATUSES.includes(req.query.status)) where.status = req.query.status;
  const q = String(req.query.q || '').trim().slice(0, 80);
  if (q) where[Op.or] = ['name', 'phone', 'email', 'location', 'subject', 'message'].map((k) => ({ [k]: { [Op.like]: `%${q}%` } }));
  const [applications, counts] = await Promise.all([
    Enquiry.findAll({ where, order: [['id', 'DESC']], limit: 300 }),
    Enquiry.count({ where: { type: 'career' }, group: ['status'] }),
  ]);
  res.json({ applications, counts: Object.fromEntries(counts.map((r) => [r.status, Number(r.count)])) });
});

/* Removes an application and its CV for good (e.g. when someone asks for their details to be deleted). */
adminCareerRoutes.delete('/careers/applications/:id', async (req, res) => {
  const app = await Enquiry.findOne({ where: { id: req.params.id, type: 'career' } });
  if (!app) throw notFound('Application not found');
  if (app.cvFile) await fs.promises.unlink(path.join(UPLOAD_DIRS.cvs, path.basename(app.cvFile))).catch(() => {});
  await app.destroy();
  await audit(req.user, 'career.application.delete', 'enquiry', app.id, { name: app.name });
  res.json({ ok: true });
});

adminCareerRoutes.get('/careers/openings', async (_req, res) => {
  const openings = await JobOpening.findAll({ order });
  // How many applications name each opening (the form sends the opening's title as the role).
  const titles = openings.map((o) => o.title);
  const rows = titles.length ? await Enquiry.count({ where: { type: 'career', subject: titles }, group: ['subject'] }) : [];
  const applied = Object.fromEntries(rows.map((r) => [r.subject, Number(r.count)]));
  res.json({ openings: openings.map((o) => ({ ...o.toJSON(), applications: applied[o.title] || 0 })) });
});

adminCareerRoutes.post('/careers/openings', async (req, res) => {
  const opening = await JobOpening.create(openingIn(req.body));
  await audit(req.user, 'career.opening.add', 'job_opening', opening.id, { title: opening.title });
  res.status(201).json({ opening });
});

adminCareerRoutes.put('/careers/openings/:id', async (req, res) => {
  const opening = await JobOpening.findByPk(req.params.id);
  if (!opening) throw notFound('Opening not found');
  const data = openingIn(req.body, { partial: true });
  if (!Object.keys(data).length) throw badRequest('Nothing to change');
  await opening.update(data);
  await audit(req.user, 'career.opening.edit', 'job_opening', opening.id, data);
  res.json({ opening });
});

adminCareerRoutes.delete('/careers/openings/:id', async (req, res) => {
  const opening = await JobOpening.findByPk(req.params.id);
  if (!opening) throw notFound('Opening not found');
  await opening.destroy();
  await audit(req.user, 'career.opening.delete', 'job_opening', opening.id, { title: opening.title });
  res.json({ ok: true });
});
