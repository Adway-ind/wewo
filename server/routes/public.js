import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { Enquiry, ENQUIRY_TYPES, Product } from '../models/index.js';
import { cvUpload, looksLikeCv } from '../middleware/upload.js';
import { badRequest, str, intIn, emailIn, phoneIn } from '../utils/http.js';

const router = Router();
const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many submissions. Please try again later.' } });

// Contact, product, wholesale, distributor and job (Careers page) enquiries (no account needed).
// Sent as JSON, or as a multipart form when a Careers application includes a CV (field "cv", PDF or Word).
router.post('/enquiries', formLimiter, cvUpload.single('cv'), async (req, res) => {
  const cv = req.file;
  try {
    const type = ENQUIRY_TYPES.includes(req.body.type) ? req.body.type : 'contact';
    if (cv && type !== 'career') throw badRequest('A CV can only be sent with a job application');
    if (cv && !(await looksLikeCv(cv))) throw badRequest('That file does not look like a PDF or Word document');
    const phone = phoneIn(req.body.phone, { required: false });
    const email = emailIn(req.body.email);
    if (!phone && !email) throw badRequest('Give a phone number or email so we can reply');

    let product = null;
    if (req.body.productId != null && req.body.productId !== '') {
      product = await Product.findOne({ where: { id: intIn(req.body.productId, { min: 1, label: 'Product' }), isActive: true } });
      if (!product) throw badRequest('That product is no longer listed');
    }

    const enquiry = await Enquiry.create({
      type: product && type === 'contact' ? 'product' : type,
      productId: product?.id ?? null,
      productName: product?.name ?? null,
      name: str(req.body.name, { required: true, max: 120, label: 'Name' }),
      phone,
      email,
      businessName: str(req.body.businessName, { max: 160, label: 'Business name' }),
      location: str(req.body.location, { max: 160, label: 'Location' }),
      subject: str(req.body.subject, { max: 200, label: 'Subject' }),
      quantity: str(req.body.quantity, { max: 120, label: 'Quantity' }),
      // Job applications only need a name and phone; other forms need a message.
      message: str(req.body.message, { required: type !== 'career', max: 3000, label: 'Message' }) ?? '',
      cvFile: cv?.filename ?? null,
      // Keep the applicant's file name for the download, minus anything that could break a header or a path.
      cvName: cv ? (path.basename(cv.originalname).replace(/[^\w.\- ()]+/g, '_').slice(-160) || `cv${path.extname(cv.filename)}`) : null,
    });
    res.status(201).json({ ok: true, id: enquiry.id });
  } catch (err) {
    if (cv) await fs.promises.unlink(cv.path).catch(() => {});
    throw err;
  }
});

export default router;
