import mongoose from 'mongoose';

const exhibitorCheckoutSchema = new mongoose.Schema(
  {
    name: {type: String, required: true, trim: true},
    phone: {type: String, required: true, trim: true},
    dateOfBirth: {type: String, required: true, trim: true},
    gender: {type: String, required: true},
    city: {type: String, required: true, trim: true},
    prositeUrl: {type: String, required: true, trim: true},
    category: {type: String, required: true},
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
