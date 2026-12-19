import Exhibitor, {
  EXHIBITOR_CATEGORIES,
  EXHIBITOR_STATUSES,
} from '../models/exhibitor.model.js';
import ExhibitorCheckout from '../models/exhibitorCheckout.model.js';
import {sendExhibitorWhatsApp} from '../modules/customer/services/whatsapp.service.js';
import {
  captureRazorpayPayment,
  createRazorpayOrder,
  fetchRazorpayPayment,
  verifyRazorpaySignature,
} from '../services/razorpay.service.js';

const APPROVED_STATUSES = new Set(['selected', 'confirmed']);
const APPLICATION_FEE = 499;
const APPLICATION_FEE_PAISE = APPLICATION_FEE * 100;

const normalizePhone = value => {
  const digits = String(value || '').replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (local.length === 10 && /^[6-9]/.test(local)) return local;
  return '';
};

const GENDERS = ['Male', 'Female', 'Other'];

const clean = value => String(value || '').trim();

const normalizeProsite = value => {
  const raw = clean(value);
  if (!raw) return '';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withProtocol);
    if (!url.hostname) return '';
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
  take('dateOfBirth', 'Date of birth');
  take('city', 'City');
  take('prositeUrl', 'Atives Prosite URL', normalizeProsite);
  if (body.prositeUrl !== undefined && !data.prositeUrl && clean(body.prositeUrl)) {
    errors.push('Enter a valid Atives Prosite URL.');
  }

  if (body.gender !== undefined || !partial) {
    const gender = clean(body.gender);
    if (!GENDERS.includes(gender)) errors.push('Select a gender.');
    else data.gender = gender;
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
  dateOfBirth: doc.dateOfBirth,
  gender: doc.gender,
  city: doc.city,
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

const confirmCapturedPayment = async ({razorpayOrderId, razorpayPaymentId}) => {
  let payment = await fetchRazorpayPayment(razorpayPaymentId);
  if (String(payment?.order_id || '') !== razorpayOrderId) {
    const error = new Error('Payment does not match this application.');
    error.status = 400;
    throw error;
  }
  if (Number(payment?.amount) !== APPLICATION_FEE_PAISE) {
    const error = new Error('Payment amount does not match the ₹499 application fee.');
    error.status = 400;
    throw error;
  }
  if (payment.status === 'authorized') {
    payment = await captureRazorpayPayment(razorpayPaymentId, APPLICATION_FEE_PAISE, 'INR');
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
    message: 'Pay the ₹499 application fee to submit this application.',
  });
};

export const createExhibitorOrder = async (req, res) => {
  try {
    const {errors, data} = parseExhibitor(req.body || {});
    if (errors.length) {
      return res.status(400).json({success: false, message: errors.join(' ')});
    }

    const exhibitionNumber = 4;
    const existing = await findRegisteredProsite(exhibitionNumber, data.prositeUrl);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This Atives Prosite URL is already registered for the exhibition.',
      });
    }

    const order = await createRazorpayOrder({
      amount: APPLICATION_FEE,
      currency: 'INR',
      receipt: `ex4_${Date.now().toString(36)}`,
      notes: {
        purpose: 'exhibitor_application',
        phone: data.phone,
        prositeUrl: data.prositeUrl.slice(0, 256),
      },
    });

    await ExhibitorCheckout.create({
      ...data,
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
          message: 'Application submitted.',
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
      return res.status(409).json({
        success: false,
        message: 'This payment is already being confirmed.',
      });
    }

    await confirmCapturedPayment({
      razorpayOrderId: locked.razorpayOrderId,
      razorpayPaymentId,
    });

    const duplicate = await findRegisteredProsite(locked.exhibitionNumber, locked.prositeUrl);
    if (duplicate) {
      locked.status = 'conflict';
      await locked.save();
      return res.status(409).json({
        success: false,
        message: 'This Atives Prosite URL is already registered. Contact us if ₹499 was deducted.',
      });
    }

    let exhibitor;
    try {
      exhibitor = await Exhibitor.create({
        name: locked.name,
        phone: locked.phone,
        dateOfBirth: locked.dateOfBirth,
        gender: locked.gender,
        city: locked.city,
        prositeUrl: locked.prositeUrl,
        category: locked.category,
        exhibitionNumber: locked.exhibitionNumber,
        applicationFee: APPLICATION_FEE,
        amountPaid: APPLICATION_FEE,
        paymentStatus: 'paid',
        razorpayOrderId: locked.razorpayOrderId,
        razorpayPaymentId,
        paidAt: new Date(),
        status: 'pending',
        source: 'customer',
      });
    } catch (createError) {
      if (createError?.code === 11000) {
        locked.status = 'conflict';
        await locked.save();
        return res.status(409).json({
          success: false,
          message: 'This application is already registered. Contact us if ₹499 was deducted.',
        });
      }
      locked.status = 'pending';
      await locked.save();
      throw createError;
    }

    locked.status = 'paid';
    locked.exhibitorId = exhibitor._id;
    locked.razorpayPaymentId = razorpayPaymentId;
    await locked.save();

    const whatsapp = await notifyApplicationReceived(exhibitor);
    return res.status(201).json({
      success: true,
      message: 'Application submitted.',
      data: toRow(exhibitor),
      whatsappDelivered: Boolean(whatsapp?.delivered),
    });
  } catch (error) {
    console.error('verifyExhibitorPayment error:', error?.message || error);
    return res.status(error?.status || 500).json({
      success: false,
      message: error?.status ? error.message : 'Could not confirm the application payment.',
    });
  }
};

export const getExhibitors = async (req, res) => {
  try {
    const filter = {};
    const status = clean(req.query.status).toLowerCase();
    const search = clean(req.query.search);
    if (status && EXHIBITOR_STATUSES.includes(status)) filter.status = status;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        {name: regex},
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
      applicationFee: 499,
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
        message: 'This Atives Prosite URL is already registered for the exhibition.',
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
        message: 'This Atives Prosite URL is already registered for the exhibition.',
      });
    }
    console.error('updateExhibitor error:', error);
    return res.status(500).json({success: false, message: 'Could not update exhibitor.'});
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
