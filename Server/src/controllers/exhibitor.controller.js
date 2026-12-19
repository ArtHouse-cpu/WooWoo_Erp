import Exhibitor, {
  EXHIBITOR_CATEGORIES,
  EXHIBITOR_STATUSES,
} from '../models/exhibitor.model.js';
import {sendExhibitorWhatsApp} from '../modules/customer/services/whatsapp.service.js';

const APPROVED_STATUSES = new Set(['selected', 'confirmed']);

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
  status: doc.status,
  notes: doc.notes || '',
  source: doc.source,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

export const createPublicExhibitor = async (req, res) => {
  try {
    const {errors, data} = parseExhibitor(req.body || {});
    if (errors.length) {
      return res.status(400).json({success: false, message: errors.join(' ')});
    }

    const exhibitionNumber = 4;
    const existing = await Exhibitor.findOne({
      exhibitionNumber,
      prositeUrl: data.prositeUrl,
    }).lean();
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This Atives Prosite URL is already registered for the exhibition.',
      });
    }

    const exhibitor = await Exhibitor.create({
      ...data,
      exhibitionNumber,
      applicationFee: 499,
      paymentStatus: 'unpaid',
      status: 'pending',
      source: 'customer',
    });

    let whatsapp = null;
    try {
      whatsapp = await sendExhibitorWhatsApp({
        to: exhibitor.phone,
        templateName: 'exapply499',
      });
    } catch (whatsappError) {
      console.error('createPublicExhibitor WhatsApp error:', whatsappError?.message || whatsappError);
      whatsapp = {delivered: false};
    }

    return res.status(201).json({
      success: true,
      message: 'Application submitted.',
      data: toRow(exhibitor),
      whatsappDelivered: Boolean(whatsapp?.delivered),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This Atives Prosite URL is already registered for the exhibition.',
      });
    }
    console.error('createPublicExhibitor error:', error);
    return res.status(500).json({success: false, message: 'Could not submit the application.'});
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
