import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    unit: {
      type: String,
      required: true,
      trim: true,
      default: 'Piece (pcs)',
    },
    category: {
      type: String,
      required: true,
      trim: true,
      default: 'Other',
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  {timestamps: true},
);

itemSchema.index({name: 1});
itemSchema.index({category: 1});
itemSchema.index({unit: 1});

const Items = mongoose.model('Items', itemSchema);

export default Items;
