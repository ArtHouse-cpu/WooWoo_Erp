import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import multer from 'multer';
import Exhibitor, {
  EXHIBITOR_CATEGORIES,
  EXHIBITOR_PAYMENT_MODES,
  EXHIBITOR_STATUSES,
} from '../models/exhibitor.model.js';
import ExhibitorCheckout from '../models/exhibitorCheckout.model.js';
import {sendExhibitorWhatsApp} from '../modules/customer/services/whatsapp.service.js';
import {uploadOnCloudinary} from '../utils/cloudinary.js';
import {
  captureRazorpayPayment,
  createRazorpayOrder,
  fetchRazorpayOrder,
  fetchRazorpayOrderPayments,
  fetchRazorpayPayment,
  verifyRazorpaySignature,
} from '../services/razorpay.service.js';

const APPROVED_STATUSES = new Set(['selected', 'confirmed']);
const APPLICATION_FEE = 499;
const APPLICATION_FEE_PAISE = APPLICATION_FEE * 100;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const localUploadsDir = path.resolve(__dirname, '../../uploads/exhibitors');
const tmpUploadsDir = path.join('/tmp', 'uploads', 'exhibitors');

let uploadsDir = localUploadsDir;
try {
  fs.mkdirSync(localUploadsDir, {recursive: true});
} catch {
  fs.mkdirSync(tmpUploadsDir, {recursive: true});
  uploadsDir = tmpUploadsDir;
}

const proofStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const safe = String(file.originalname || 'proof').replace(/[^\w.-]+/g, '');
    cb(null, `${Date.now()}-${safe || 'proof'}`);
  },
});

export const uploadExhibitorProof = multer({
  storage: proofStorage,
  limits: {fileSize: 5 * 1024 * 1024, files: 1},
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|jpg|png|webp)$/i.test(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new Error('Upload a JPG, PNG, or WEBP proof image.'));
  },
});

const normalizePhone = value => {
  const digits = String(value || '').replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (local.length === 10 && /^[6-9]/.test(local)) return local;
  return '';
};

const clean = value => String(value || '').trim();

const PROSITE_PATTERN = /^(?:https?:\/\/)?(?:www\.)?1atives\.com\/(pro|biz)\/([a-z0-9][a-z0-9_-]*)\/?$/i;
const PROSITE_FORMAT_MESSAGE = 'Enter a URL like 1atives.com/pro/your-name or 1atives.com/biz/your-name.';
const PORTFOLIO_FORMAT_MESSAGE = 'Enter a valid Instagram, website, or portfolio URL.';

const normalizeProsite = value => {
  const raw = clean(value);
  if (!raw) return '';
  const match = raw.match(PROSITE_PATTERN);
  if (!match) return '';
  return `https://1atives.com/${match[1].toLowerCase()}/${match[2].toLowerCase()}`;
};

const normalizePortfolio = value => {
  const raw = clean(value);
  if (!raw) return '';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withProtocol);
    if (!url.hostname.includes('.')) return '';
    return url.toString().replace(/\/$/, '');
  } catch {
    return '';
  }
};

const parseExhibitor = (body, {partial = false} = {}) => {
  const errors = [];
  const data = {};

  const take = (key, label, transform = clean) => {
    if (body[key] === undefined) {
      if (!partial) errors.push(`${label} is required.`);
      return;
    }
    const value = transform(body[key]);
    if (!value) errors.push(`${label} is required.`);
    else data[key] = value;
  };

  take('name', 'Exhibitor name');
  take('phone', 'WhatsApp number', normalizePhone);
  if (body.phone !== undefined && !data.phone && clean(body.phone)) {
    const requiredIndex = errors.lastIndexOf('WhatsApp number is required.');
    if (requiredIndex >= 0) errors.splice(requiredIndex, 1);
    errors.push('Enter a valid 10-digit WhatsApp number.');
  }
  if (body.alternativePhone !== undefined) {
    const alternativePhone = clean(body.alternativePhone);
    if (!alternativePhone) {
      data.alternativePhone = '';
    } else {
      const normalized = normalizePhone(alternativePhone);
      if (!normalized) errors.push('Enter a valid 10-digit alternative phone number.');
      else data.alternativePhone = normalized;
    }
  }
  if (body.prositeUrl !== undefined) {
    const prositeUrl = normalizeProsite(body.prositeUrl);
    if (clean(body.prositeUrl) && !prositeUrl) errors.push(PROSITE_FORMAT_MESSAGE);
    else if (prositeUrl) data.prositeUrl = prositeUrl;
  }
  if (body.portfolioUrl !== undefined) {
    const portfolioUrl = normalizePortfolio(body.portfolioUrl);
    if (clean(body.portfolioUrl) && !portfolioUrl) errors.push(PORTFOLIO_FORMAT_MESSAGE);
    else if (portfolioUrl && !data.prositeUrl) data.prositeUrl = portfolioUrl;
  }
  if (!partial && !data.prositeUrl && !errors.includes(PROSITE_FORMAT_MESSAGE) && !errors.includes(PORTFOLIO_FORMAT_MESSAGE)) {
    errors.push('Add an Atives Prosite URL or an Instagram / portfolio URL.');
  }

  if (body.category !== undefined || !partial) {
    const category = clean(body.category);
    if (!EXHIBITOR_CATEGORIES.includes(category)) errors.push('Select a category.');
    else data.category = category;
  }

  if (body.status !== undefined) {
    const status = clean(body.status).toLowerCase();
    if (!EXHIBITOR_STATUSES.includes(status)) errors.push('Invalid status.');
    else data.status = status;
  }

  if (body.paymentStatus !== undefined) {
    const paymentStatus = clean(body.paymentStatus).toLowerCase();
    if (!['unpaid', 'paid', 'refunded'].includes(paymentStatus)) {
      errors.push('Invalid payment status.');
    } else {
      data.paymentStatus = paymentStatus;
    }
  }

  if (body.notes !== undefined) data.notes = clean(body.notes);

  if (body.city !== undefined) data.city = clean(body.city);

  if (body.dateOfBirth !== undefined) data.dateOfBirth = clean(body.dateOfBirth);

  if (body.gender !== undefined) {
    const gender = clean(body.gender);
    if (!['Male', 'Female', 'Other', ''].includes(gender)) {
      errors.push('Select a valid gender.');
    } else {
      data.gender = gender;
    }
  }

  if (body.exhibitionNumber !== undefined) {
    const exhibitionNumber = Number(body.exhibitionNumber);
    if (!Number.isFinite(exhibitionNumber) || exhibitionNumber < 1) {
      errors.push('Invalid exhibition number.');
    } else {
      data.exhibitionNumber = exhibitionNumber;
    }
  }

  return {errors, data};
};

const toRow = doc => ({
  _id: doc._id,
  name: doc.name,
  phone: doc.phone || '',
  alternativePhone: doc.alternativePhone || '',
  dateOfBirth: doc.dateOfBirth || '',
  gender: doc.gender || '',
  city: doc.city || '',
  prositeUrl: doc.prositeUrl,
  category: doc.category,
  exhibitionNumber: doc.exhibitionNumber,
  applicationFee: doc.applicationFee,
  paymentStatus: doc.paymentStatus,
  amountPaid: doc.amountPaid || 0,
  razorpayOrderId: doc.razorpayOrderId || '',
  razorpayPaymentId: doc.razorpayPaymentId || '',
  paidAt: doc.paidAt || null,
  status: doc.status,
  approvalPaymentMode: doc.approvalPaymentMode || '',
  approvalInvoiceNumber: doc.approvalInvoiceNumber || '',
  approvalAmount: doc.approvalAmount || 0,
  approvalMembership:
    doc.approvalMembership === true ? true : doc.approvalMembership === false ? false : null,
  approvalReceivedBy: doc.approvalReceivedBy || '',
  approvalProofUrl: doc.approvalProofUrl || '',
  approvedAt: doc.approvedAt || null,
  notes: doc.notes || '',
  source: doc.source,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

const findRegisteredProsite = (exhibitionNumber, prositeUrl) =>
  Exhibitor.findOne({exhibitionNumber, prositeUrl}).lean();

const notifyApplicationReceived = async exhibitor => {
  try {
    return await sendExhibitorWhatsApp({
      to: exhibitor.phone,
      templateName: 'exapply499',
    });
  } catch (whatsappError) {
    console.error('exhibitor WhatsApp error:', whatsappError?.message || whatsappError);
    return {delivered: false};
  }
};

const ALLOWED_GENDERS = new Set(['Male', 'Female', 'Other', '']);

const exhibitorBelongsToCheckout = (exhibitor, checkout, razorpayPaymentId) => {
  if (!exhibitor) return false;
  if (String(exhibitor.phone || '') !== String(checkout.phone || '')) return false;
  const orderMatch = Boolean(checkout.razorpayOrderId) && exhibitor.razorpayOrderId === checkout.razorpayOrderId;
  const paymentMatch = Boolean(razorpayPaymentId) && exhibitor.razorpayPaymentId === razorpayPaymentId;
  return orderMatch || paymentMatch;
};

const exhibitorFullyMatchesCheckout = (exhibitor, checkout, razorpayPaymentId) =>
  exhibitorBelongsToCheckout(exhibitor, checkout, razorpayPaymentId) &&
  exhibitor.razorpayOrderId === checkout.razorpayOrderId &&
  (!razorpayPaymentId || exhibitor.razorpayPaymentId === razorpayPaymentId);

const checkoutFee = checkout => {
  const amount = Number(checkout?.amount);
  return Number.isFinite(amount) && amount > 0 ? amount : APPLICATION_FEE;
};

const syncExhibitorPayment = async (exhibitor, checkout, razorpayPaymentId) => {
  let dirty = false;
  if (exhibitor.razorpayOrderId !== checkout.razorpayOrderId) {
    exhibitor.razorpayOrderId = checkout.razorpayOrderId;
    dirty = true;
  }
  if (razorpayPaymentId && exhibitor.razorpayPaymentId !== razorpayPaymentId) {
    exhibitor.razorpayPaymentId = razorpayPaymentId;
    dirty = true;
  }
  if (exhibitor.paymentStatus !== 'paid') {
    exhibitor.paymentStatus = 'paid';
    dirty = true;
  }
  const fee = checkoutFee(checkout);
  if (Number(exhibitor.amountPaid) !== fee) {
    exhibitor.amountPaid = fee;
    dirty = true;
  }
  if (Number(exhibitor.applicationFee) !== fee) {
    exhibitor.applicationFee = fee;
    dirty = true;
  }
  if (dirty) await exhibitor.save();
  return exhibitor;
};

const fulfillPaidCheckout = async (checkout, razorpayPaymentId) => {
  if (checkout.status === 'paid' && checkout.exhibitorId && checkout.completionToken) {
    const existing = await Exhibitor.findById(checkout.exhibitorId);
    if (exhibitorFullyMatchesCheckout(existing, checkout, checkout.razorpayPaymentId || razorpayPaymentId)) {
      return {
        completionToken: checkout.completionToken,
        detailsPending: !existing.prositeUrl,
      };
    }
  }

  await confirmCapturedPayment({
    razorpayOrderId: checkout.razorpayOrderId,
    razorpayPaymentId,
    expectedAmount: checkoutFee(checkout),
  });

  const completionToken = checkout.completionToken || crypto.randomBytes(24).toString('hex');
  const fee = checkoutFee(checkout);
  let exhibitor = checkout.exhibitorId ? await Exhibitor.findById(checkout.exhibitorId) : null;
  if (!exhibitorBelongsToCheckout(exhibitor, checkout, razorpayPaymentId)) exhibitor = null;
  if (!exhibitor && razorpayPaymentId) {
    const byPayment = await Exhibitor.findOne({razorpayPaymentId});
    if (exhibitorBelongsToCheckout(byPayment, checkout, razorpayPaymentId)) exhibitor = byPayment;
  }
  if (!exhibitor && checkout.razorpayOrderId) {
    const byOrder = await Exhibitor.findOne({razorpayOrderId: checkout.razorpayOrderId});
    if (exhibitorBelongsToCheckout(byOrder, checkout, razorpayPaymentId)) exhibitor = byOrder;
  }
  if (!exhibitor) {
    try {
      exhibitor = await Exhibitor.create({
        name: checkout.name,
        phone: checkout.phone,
        alternativePhone: checkout.alternativePhone || '',
        dateOfBirth: checkout.dateOfBirth || '',
        gender: ALLOWED_GENDERS.has(checkout.gender) ? checkout.gender : '',
        city: checkout.city || '',
        prositeUrl: '',
        category: '',
        exhibitionNumber: checkout.exhibitionNumber,
        applicationFee: fee,
        amountPaid: fee,
        paymentStatus: 'paid',
        razorpayOrderId: checkout.razorpayOrderId,
        razorpayPaymentId,
        paidAt: new Date(),
        status: 'pending',
        source: 'customer',
      });
      await notifyApplicationReceived(exhibitor);
    } catch (createError) {
      if (createError?.code !== 11000) throw createError;
      const duplicate = await Exhibitor.findOne({
        $or: [{razorpayPaymentId}, {razorpayOrderId: checkout.razorpayOrderId}],
      });
      if (!exhibitorBelongsToCheckout(duplicate, checkout, razorpayPaymentId)) throw createError;
      exhibitor = duplicate;
    }
  }

  await syncExhibitorPayment(exhibitor, checkout, razorpayPaymentId);

  checkout.status = 'paid';
  checkout.exhibitorId = exhibitor._id;
  checkout.razorpayPaymentId = razorpayPaymentId;
  checkout.completionToken = completionToken;
  await checkout.save();

  return {
    completionToken,
    detailsPending: !exhibitor.prositeUrl,
  };
};

const findCapturedPaymentId = async checkout => {
  const payments = await fetchRazorpayOrderPayments(checkout.razorpayOrderId);
  const captured = (payments?.items || []).find(
    payment => payment.status === 'captured' || payment.status === 'authorized',
  );
  if (captured?.id) return captured.id;
  return '';
};

let reconcileInFlight = null;

export const reconcileCapturedCheckouts = async () => {
  if (reconcileInFlight) return reconcileInFlight;

  reconcileInFlight = (async () => {
    const openCheckouts = await ExhibitorCheckout.find({
      status: {$in: ['pending', 'verifying', 'paid', 'conflict']},
    }).sort({createdAt: -1});

    const recoverCheckout = async checkout => {
      try {
        if (checkout.status === 'paid' && checkout.exhibitorId) {
          const existing = await Exhibitor.findById(checkout.exhibitorId);
          if (exhibitorFullyMatchesCheckout(existing, checkout, checkout.razorpayPaymentId)) return;
        }
        const paymentId = await findCapturedPaymentId(checkout);
        if (!paymentId) return;
        await fulfillPaidCheckout(checkout, paymentId);
      } catch (reconcileError) {
        console.error(
          'reconcileCapturedCheckouts error:',
          checkout.razorpayOrderId,
          reconcileError?.message || reconcileError,
        );
      }
    };

    const concurrency = 4;
    for (let index = 0; index < openCheckouts.length; index += concurrency) {
      await Promise.all(openCheckouts.slice(index, index + concurrency).map(recoverCheckout));
    }
  })().finally(() => {
    reconcileInFlight = null;
  });

  return reconcileInFlight;
};

const resumeCapturedCheckout = async (phone, exhibitionNumber) => {
  const paidPending = await ExhibitorCheckout.findOne({
    phone,
    exhibitionNumber,
    status: 'paid',
    amount: APPLICATION_FEE,
    completionToken: {$gt: ''},
  }).sort({createdAt: -1});
  if (paidPending?.exhibitorId) {
    const existing = await Exhibitor.findById(paidPending.exhibitorId);
    if (existing && !existing.prositeUrl) {
      return {
        completionToken: paidPending.completionToken,
        detailsPending: true,
      };
    }
  }

  const openCheckouts = await ExhibitorCheckout.find({
    phone,
    exhibitionNumber,
    status: {$in: ['pending', 'verifying']},
    amount: APPLICATION_FEE,
  }).sort({createdAt: -1});

  for (const checkout of openCheckouts) {
    const paymentId = await findCapturedPaymentId(checkout);
    if (!paymentId) continue;

    try {
      return await fulfillPaidCheckout(checkout, paymentId);
    } catch (resumeError) {
      console.error('resumeCapturedCheckout error:', resumeError?.message || resumeError);
    }
  }

  return null;
};

const confirmCapturedPayment = async ({razorpayOrderId, razorpayPaymentId, expectedAmount = APPLICATION_FEE}) => {
  const expectedPaise = Math.round(Number(expectedAmount) * 100);
  let payment = await fetchRazorpayPayment(razorpayPaymentId);
  if (String(payment?.order_id || '') !== razorpayOrderId) {
    const error = new Error('Payment does not match this application.');
    error.status = 400;
    throw error;
  }
  const order = await fetchRazorpayOrder(razorpayOrderId);
  if (Number(order?.amount) !== expectedPaise) {
    const error = new Error(`Payment amount does not match the ₹${expectedAmount} application fee.`);
    error.status = 400;
    throw error;
  }
  // Customer fee bearer adds Razorpay's convenience fee on top of the order amount.
  if (Number(payment?.amount) < expectedPaise) {
    const error = new Error(`Payment amount does not match the ₹${expectedAmount} application fee.`);
    error.status = 400;
    throw error;
  }
  if (payment.status === 'authorized') {
    payment = await captureRazorpayPayment(razorpayPaymentId, Number(payment.amount), 'INR');
  }
  if (payment.status !== 'captured') {
    const error = new Error('Payment is not captured yet. Please try again in a moment.');
    error.status = 409;
    throw error;
  }
  return payment;
};

export const createPublicExhibitor = async (_req, res) => {
  return res.status(402).json({
    success: false,
    message: `Pay the ₹${APPLICATION_FEE} application fee to submit this application.`,
  });
};

export const createExhibitorOrder = async (req, res) => {
  try {
    const {errors, data} = parseExhibitor({
      name: req.body?.name,
      phone: req.body?.phone,
      alternativePhone: req.body?.alternativePhone,
    }, {partial: true});
    if (!data.name && !errors.includes('Exhibitor name is required.')) {
      errors.push('Exhibitor name is required.');
    }
    if (!data.phone && !errors.some(message => message.includes('WhatsApp'))) {
      errors.push(clean(req.body?.phone) ? 'Enter a valid 10-digit WhatsApp number.' : 'WhatsApp number is required.');
    }
    if (errors.length) {
      return res.status(400).json({success: false, message: errors.join(' ')});
    }

    const exhibitionNumber = 4;
    const resumed = await resumeCapturedCheckout(data.phone, exhibitionNumber);
    if (resumed) {
      return res.status(200).json({
        success: true,
        mode: 'paid',
        completionToken: resumed.completionToken,
        detailsPending: resumed.detailsPending,
        message: 'Payment received.',
      });
    }

    const order = await createRazorpayOrder({
      amount: APPLICATION_FEE,
      currency: 'INR',
      receipt: `ex4_${Date.now().toString(36)}`,
      notes: {
        purpose: 'exhibitor_application',
        phone: data.phone,
      },
    });

    await ExhibitorCheckout.create({
      name: data.name,
      phone: data.phone,
      alternativePhone: data.alternativePhone || '',
      exhibitionNumber,
      amount: APPLICATION_FEE,
      razorpayOrderId: order.id,
      status: 'pending',
    });

    return res.status(201).json({
      success: true,
      mode: 'razorpay',
      keyId: String(process.env.RAZORPAY_KEY_ID || '').trim(),
      orderId: order.id,
      amount: order.amount,
      currency: order.currency || 'INR',
    });
  } catch (error) {
    console.error('createExhibitorOrder error:', error?.message || error);
    return res.status(error?.status || 500).json({
      success: false,
      message: error?.status ? error.message : 'Could not start the application payment.',
    });
  }
};

export const verifyExhibitorPayment = async (req, res) => {
  const razorpayOrderId = String(req.body?.razorpayOrderId || '').trim();
  const razorpayPaymentId = String(req.body?.razorpayPaymentId || '').trim();
  const razorpaySignature = String(req.body?.razorpaySignature || '').trim();

  try {
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({success: false, message: 'Payment confirmation is incomplete.'});
    }

    const checkout = await ExhibitorCheckout.findOne({razorpayOrderId});
    if (!checkout) {
      return res.status(404).json({success: false, message: 'Payment order was not found.'});
    }

    if (!verifyRazorpaySignature({
      razorpayOrderId: checkout.razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    })) {
      return res.status(400).json({success: false, message: 'Payment could not be verified.'});
    }

    if (checkout.status === 'paid' && checkout.exhibitorId) {
      const existing = await Exhibitor.findById(checkout.exhibitorId);
      if (existing) {
        return res.status(200).json({
          success: true,
          message: existing.prositeUrl ? 'Application submitted.' : 'Payment received.',
          completionToken: checkout.completionToken,
          detailsPending: !existing.prositeUrl,
          data: toRow(existing),
        });
      }
    }
    if (checkout.status === 'conflict') {
      return res.status(409).json({
        success: false,
        message: 'This payment was received, but the application could not be saved. Contact us with your payment id.',
      });
    }

    const locked = await ExhibitorCheckout.findOneAndUpdate(
      {razorpayOrderId, status: {$in: ['pending', 'verifying']}},
      {$set: {status: 'verifying', razorpayPaymentId}},
      {new: true},
    );
    if (!locked) {
      const paidCheckout = await ExhibitorCheckout.findOne({razorpayOrderId, status: 'paid'});
      if (paidCheckout?.exhibitorId) {
        const existing = await Exhibitor.findById(paidCheckout.exhibitorId);
        if (existing) {
          return res.status(200).json({
            success: true,
            message: existing.prositeUrl ? 'Application submitted.' : 'Payment received.',
            completionToken: paidCheckout.completionToken,
            detailsPending: !existing.prositeUrl,
            data: toRow(existing),
          });
        }
      }
      return res.status(409).json({
        success: false,
        message: 'This payment is already being confirmed.',
      });
    }

    try {
      const result = await fulfillPaidCheckout(locked, razorpayPaymentId);
      const exhibitor = await Exhibitor.findOne({razorpayOrderId: locked.razorpayOrderId});
      return res.status(201).json({
        success: true,
        message: 'Payment received.',
        completionToken: result.completionToken,
        detailsPending: result.detailsPending,
        data: exhibitor ? toRow(exhibitor) : undefined,
      });
    } catch (confirmError) {
      if (locked.status === 'verifying') {
        locked.status = 'pending';
        await locked.save();
      }
      throw confirmError;
    }
  } catch (error) {
    console.error('verifyExhibitorPayment error:', error?.message || error);
    return res.status(error?.status || 500).json({
      success: false,
      message: error?.status ? error.message : 'Could not confirm the application payment.',
    });
  }
};

export const completeExhibitorApplication = async (req, res) => {
  try {
    const completionToken = clean(req.body?.completionToken);
    if (!completionToken) {
      return res.status(400).json({success: false, message: `Payment confirmation is missing. Pay ₹${APPLICATION_FEE} again to continue.`});
    }

    const {errors, data} = parseExhibitor({
      prositeUrl: req.body?.prositeUrl,
      portfolioUrl: req.body?.portfolioUrl,
      category: req.body?.category,
    }, {partial: true});
    if (!data.prositeUrl && !errors.includes(PROSITE_FORMAT_MESSAGE) && !errors.includes(PORTFOLIO_FORMAT_MESSAGE)) {
      errors.push('Add an Atives Prosite URL or an Instagram / portfolio URL.');
    }
    if (!data.category && !errors.includes('Select a category.')) {
      errors.push('Select a category.');
    }
    if (errors.length) {
      return res.status(400).json({success: false, message: errors.join(' ')});
    }

    const checkout = await ExhibitorCheckout.findOne({completionToken, status: 'paid'});
    if (!checkout?.exhibitorId) {
      return res.status(404).json({success: false, message: 'Paid application was not found. Contact us with your payment id.'});
    }

    const exhibitor = await Exhibitor.findById(checkout.exhibitorId);
    if (!exhibitor) {
      return res.status(404).json({success: false, message: 'Paid application was not found. Contact us with your payment id.'});
    }
    if (exhibitor.prositeUrl && exhibitor.category) {
      return res.status(200).json({
        success: true,
        message: 'Application submitted.',
        data: toRow(exhibitor),
      });
    }

    const duplicate = await findRegisteredProsite(exhibitor.exhibitionNumber, data.prositeUrl);
    if (duplicate && String(duplicate._id) !== String(exhibitor._id)) {
      return res.status(409).json({
        success: false,
        message: 'This URL is already registered for the exhibition.',
      });
    }

    exhibitor.prositeUrl = data.prositeUrl;
    exhibitor.category = data.category;
    try {
      await exhibitor.save();
    } catch (saveError) {
      if (saveError?.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'This URL is already registered for the exhibition.',
        });
      }
      throw saveError;
    }

    checkout.prositeUrl = data.prositeUrl;
    checkout.category = data.category;
    await checkout.save();

    return res.status(200).json({
      success: true,
      message: 'Application submitted.',
      data: toRow(exhibitor),
    });
  } catch (error) {
    console.error('completeExhibitorApplication error:', error?.message || error);
    return res.status(error?.status || 500).json({
      success: false,
      message: error?.status ? error.message : 'Could not save the exhibition details.',
    });
  }
};

export const getExhibitors = async (req, res) => {
  try {
    try {
      await reconcileCapturedCheckouts();
    } catch (reconcileError) {
      console.error('getExhibitors reconcile error:', reconcileError?.message || reconcileError);
    }
    const filter = {};
    const status = clean(req.query.status).toLowerCase();
    const search = clean(req.query.search);
    if (status && EXHIBITOR_STATUSES.includes(status)) filter.status = status;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        {name: regex},
        {phone: regex},
        {alternativePhone: regex},
        {city: regex},
        {category: regex},
        {prositeUrl: regex},
      ];
    }
    const rows = await Exhibitor.find(filter).sort({createdAt: -1}).lean();
    return res.status(200).json({success: true, exhibitors: rows.map(toRow)});
  } catch (error) {
    console.error('getExhibitors error:', error);
    return res.status(500).json({success: false, message: 'Failed to fetch exhibitors.'});
  }
};

export const getExhibitorById = async (req, res) => {
  try {
    const row = await Exhibitor.findById(req.params.id).lean();
    if (!row) {
      return res.status(404).json({success: false, message: 'Exhibitor not found.'});
    }
    return res.status(200).json({success: true, exhibitor: toRow(row)});
  } catch (error) {
    console.error('getExhibitorById error:', error);
    return res.status(500).json({success: false, message: 'Failed to fetch exhibitor.'});
  }
};

export const createExhibitor = async (req, res) => {
  try {
    const {errors, data} = parseExhibitor(req.body || {});
    if (errors.length) {
      return res.status(400).json({success: false, message: errors.join(' ')});
    }
    const exhibitor = await Exhibitor.create({
      ...data,
      exhibitionNumber: data.exhibitionNumber || 4,
      applicationFee: APPLICATION_FEE,
      source: 'admin',
      status: data.status || 'pending',
    });
    return res.status(201).json({
      success: true,
      message: 'Exhibitor created.',
      data: toRow(exhibitor),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This URL is already registered for the exhibition.',
      });
    }
    console.error('createExhibitor error:', error);
    return res.status(500).json({success: false, message: 'Could not create exhibitor.'});
  }
};

export const updateExhibitor = async (req, res) => {
  try {
    const {errors, data} = parseExhibitor(req.body || {}, {partial: true});
    if (errors.length) {
      return res.status(400).json({success: false, message: errors.join(' ')});
    }
    if (!Object.keys(data).length) {
      return res.status(400).json({success: false, message: 'Nothing to update.'});
    }
    const previous = await Exhibitor.findById(req.params.id).lean();
    if (!previous) {
      return res.status(404).json({success: false, message: 'Exhibitor not found.'});
    }

    const exhibitor = await Exhibitor.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });
    if (!exhibitor) {
      return res.status(404).json({success: false, message: 'Exhibitor not found.'});
    }

    const becameApproved =
      APPROVED_STATUSES.has(exhibitor.status) &&
      !APPROVED_STATUSES.has(previous.status);
    let whatsapp = null;
    if (becameApproved && exhibitor.phone) {
      try {
        whatsapp = await sendExhibitorWhatsApp({
          to: exhibitor.phone,
          templateName: 'exselectstall',
        });
      } catch (whatsappError) {
        console.error('updateExhibitor WhatsApp error:', whatsappError?.message || whatsappError);
        whatsapp = {delivered: false};
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Exhibitor updated.',
      data: toRow(exhibitor),
      whatsappDelivered: whatsapp ? Boolean(whatsapp.delivered) : undefined,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This URL is already registered for the exhibition.',
      });
    }
    console.error('updateExhibitor error:', error);
    return res.status(500).json({success: false, message: 'Could not update exhibitor.'});
  }
};

const parseMembership = value => {
  const raw = clean(value).toLowerCase();
  if (raw === 'yes' || raw === 'true' || raw === '1') return true;
  if (raw === 'no' || raw === 'false' || raw === '0') return false;
  return null;
};

const storeProofImage = async filePath => {
  const uploadedUrl = await uploadOnCloudinary(filePath, {
    folder: 'woowoo/exhibitors',
  });
  if (uploadedUrl) return uploadedUrl;

  if (filePath && fs.existsSync(filePath) && uploadsDir === localUploadsDir) {
    return `/uploads/exhibitors/${path.basename(filePath)}`;
  }
  return '';
};

export const approveExhibitor = async (req, res) => {
  try {
    const paymentMode = clean(req.body?.paymentMode);
    const invoiceNumber = clean(req.body?.invoiceNumber);
    const amount = Number(req.body?.amount);
    const membership = parseMembership(req.body?.membership);
    const receivedBy = clean(req.body?.receivedBy);
    const errors = [];

    if (!EXHIBITOR_PAYMENT_MODES.includes(paymentMode)) {
      errors.push('Select a payment mode.');
    }
    if (!invoiceNumber) errors.push('Invoice number is required.');
    if (!Number.isFinite(amount) || amount <= 0) {
      errors.push('Enter a valid amount.');
    }
    if (membership === null) errors.push('Select membership yes or no.');
    if (!receivedBy) errors.push('Received by is required.');

    const exhibitor = await Exhibitor.findById(req.params.id);
    if (!exhibitor) {
      if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(404).json({success: false, message: 'Exhibitor not found.'});
    }

    if (!req.file?.path && !exhibitor.approvalProofUrl) {
      errors.push('Upload proof of payment.');
    }
    if (errors.length) {
      if (req.file?.path && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      return res.status(400).json({success: false, message: errors.join(' ')});
    }

    let proofUrl = exhibitor.approvalProofUrl || '';
    if (req.file?.path) {
      proofUrl = await storeProofImage(req.file.path);
      if (!proofUrl) {
        return res.status(500).json({
          success: false,
          message: 'Could not store the payment proof.',
        });
      }
    }

    const previousStatus = exhibitor.status;
    exhibitor.approvalPaymentMode = paymentMode;
    exhibitor.approvalInvoiceNumber = invoiceNumber;
    exhibitor.approvalAmount = amount;
    exhibitor.approvalMembership = membership;
    exhibitor.approvalReceivedBy = receivedBy;
    exhibitor.approvalProofUrl = proofUrl;
    exhibitor.approvedAt = exhibitor.approvedAt || new Date();
    if (!APPROVED_STATUSES.has(exhibitor.status)) {
      exhibitor.status = 'selected';
    }
    await exhibitor.save();

    const becameApproved =
      APPROVED_STATUSES.has(exhibitor.status) &&
      !APPROVED_STATUSES.has(previousStatus);
    let whatsapp = null;
    if (becameApproved && exhibitor.phone) {
      try {
        whatsapp = await sendExhibitorWhatsApp({
          to: exhibitor.phone,
          templateName: 'exselectstall',
        });
      } catch (whatsappError) {
        console.error('approveExhibitor WhatsApp error:', whatsappError?.message || whatsappError);
        whatsapp = {delivered: false};
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Exhibitor approved.',
      data: toRow(exhibitor),
      whatsappDelivered: whatsapp ? Boolean(whatsapp.delivered) : undefined,
    });
  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch {
        // The proof file is already gone.
      }
    }
    console.error('approveExhibitor error:', error);
    return res.status(500).json({success: false, message: 'Could not approve exhibitor.'});
  }
};

export const deleteExhibitor = async (req, res) => {
  try {
    const exhibitor = await Exhibitor.findByIdAndDelete(req.params.id);
    if (!exhibitor) {
      return res.status(404).json({success: false, message: 'Exhibitor not found.'});
    }
    return res.status(200).json({success: true, message: 'Exhibitor deleted.'});
  } catch (error) {
    console.error('deleteExhibitor error:', error);
    return res.status(500).json({success: false, message: 'Could not delete exhibitor.'});
  }
};
