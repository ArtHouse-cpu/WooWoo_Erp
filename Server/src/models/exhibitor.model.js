import mongoose from 'mongoose';

export const EXHIBITOR_CATEGORIES = [
  'Art',
  'Craft',
  'Fashion',
  'Accessories',
  'Food',
  'Games',
];

export const EXHIBITOR_STATUSES = ['pending', 'selected', 'rejected', 'confirmed'];

const exhibitorSchema = new mongoose.Schema(
  {
    name: {type: String, required: true, trim: true},
    phone: {type: String, required: true, trim: true},
    dateOfBirth: {type: String, required: true, trim: true},
    gender: {type: String, required: true, enum: ['Male', 'Female', 'Other']},
    city: {type: String, required: true, trim: true},
    prositeUrl: {type: String, required: true, trim: true},
    category: {type: String, required: true, enum: EXHIBITOR_CATEGORIES},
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
    notes: {type: String, trim: true, default: ''},
    source: {type: String, enum: ['customer', 'admin'], default: 'customer'},
  },
  {timestamps: true},
);

exhibitorSchema.index({exhibitionNumber: 1, prositeUrl: 1}, {unique: true});
exhibitorSchema.index(
  {razorpayPaymentId: 1},
  {unique: true, partialFilterExpression: {razorpayPaymentId: {$type: 'string', $gt: ''}}},
);

export default mongoose.model('Exhibitor', exhibitorSchema);
