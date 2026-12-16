import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { Enquiry, ENQUIRY_TYPES, Product } from '../models/index.js';
import { badRequest, str, intIn, emailIn, phoneIn } from '../utils/http.js';

const router = Router();
const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many submissions. Please try again later.' } });

// Contact, product, wholesale, distributor and job (Careers page) enquiries (no account needed)
router.post('/enquiries', formLimiter, async (req, res) => {
  const type = ENQUIRY_TYPES.includes(req.body.type) ? req.body.type : 'contact';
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
    message: str(req.body.message, { required: true, max: 3000, label: 'Message' }),
  });
  res.status(201).json({ ok: true, id: enquiry.id });
});

export default router;
