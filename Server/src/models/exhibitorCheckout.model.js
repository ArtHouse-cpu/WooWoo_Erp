import mongoose from 'mongoose';

const exhibitorCheckoutSchema = new mongoose.Schema(
  {
    name: {type: String, required: true, trim: true},
    phone: {type: String, required: true, trim: true},
    alternativePhone: {type: String, trim: true, default: ''},
    dateOfBirth: {type: String, trim: true, default: ''},
    gender: {type: String, default: ''},
    city: {type: String, trim: true, default: ''},
    prositeUrl: {type: String, trim: true, default: ''},
    category: {type: String, default: ''},
    completionToken: {type: String, default: '', index: true},
    exhibitionNumber: {type: Number, default: 4},
    amount: {type: Number, required: true},
    razorpayOrderId: {type: String, required: true, unique: true},
    razorpayPaymentId: {type: String, default: ''},
    exhibitorId: {type: mongoose.Schema.Types.ObjectId, ref: 'Exhibitor', default: null},
    status: {
      type: String,
      enum: ['pending', 'verifying', 'paid', 'conflict'],
      default: 'pending',
    },
  },
  {timestamps: true},
);

export default mongoose.model('ExhibitorCheckout', exhibitorCheckoutSchema);
