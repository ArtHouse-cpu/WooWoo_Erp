import mongoose from 'mongoose';

export const EXHIBITOR_CATEGORIES = [
  'Art',
  'Craft',
  'Fashion',
  'Accessories',
  'Food',
  'Games',
  'Lifestyle',
  'Others',
];

export const EXHIBITOR_STATUSES = [
  'pending',
  'selected',
  'rejected',
  'confirmed',
  'cancelled',
];

export const EXHIBITOR_PAYMENT_MODES = ['UPI', 'Cash', 'Card', 'Wallet'];

const exhibitorSchema = new mongoose.Schema(
  {
    name: {type: String, required: true, trim: true},
    phone: {type: String, required: true, trim: true},
    alternativePhone: {type: String, trim: true, default: ''},
    dateOfBirth: {type: String, trim: true, default: ''},
    gender: {type: String, enum: ['Male', 'Female', 'Other', ''], default: ''},
    city: {type: String, trim: true, default: ''},
    prositeUrl: {type: String, trim: true, default: ''},
    category: {type: String, enum: [...EXHIBITOR_CATEGORIES, ''], default: ''},
    exhibitionNumber: {type: Number, default: 4, min: 1},
    applicationFee: {type: Number, default: 499, min: 0},
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'refunded'],
      default: 'unpaid',
    },
    amountPaid: {type: Number, default: 0, min: 0},
    razorpayOrderId: {type: String, trim: true, default: ''},
    razorpayPaymentId: {type: String, trim: true, default: ''},
    paidAt: {type: Date, default: null},
    status: {
      type: String,
      enum: EXHIBITOR_STATUSES,
      default: 'pending',
    },
    approvalPaymentMode: {
      type: String,
      enum: [...EXHIBITOR_PAYMENT_MODES, ''],
      default: '',
    },
    approvalInvoiceNumber: {type: String, trim: true, default: ''},
    approvalAmount: {type: Number, default: 0, min: 0},
    approvalMembership: {type: Boolean, default: null},
    approvalReceivedBy: {type: String, trim: true, default: ''},
    approvalProofUrl: {type: String, trim: true, default: ''},
    approvedAt: {type: Date, default: null},
    notes: {type: String, trim: true, default: ''},
    source: {type: String, enum: ['customer', 'admin'], default: 'customer'},
  },
  {timestamps: true},
);

exhibitorSchema.index(
  {exhibitionNumber: 1, prositeUrl: 1},
  {unique: true, partialFilterExpression: {prositeUrl: {$type: 'string', $gt: ''}}},
);
exhibitorSchema.index(
  {razorpayPaymentId: 1},
  {unique: true, partialFilterExpression: {razorpayPaymentId: {$type: 'string', $gt: ''}}},
);

export default mongoose.model('Exhibitor', exhibitorSchema);
