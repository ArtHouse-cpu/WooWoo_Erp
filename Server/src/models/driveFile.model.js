import mongoose from 'mongoose';

const driveFileSchema= new mongoose.Schema({
    name:{type:String,required:true,trim:true},
     originalName: { type: String, required: true, trim: true },
    key: { type: String, required: true, unique: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    kind: {
      type: String,
      enum: ['image', 'video', 'sheet', 'doc', 'link'],
      required: true,
    },
    segment: { type: String, required: true, trim: true },
    tags: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ['pending', 'ready'],
      default: 'pending',
    },
    uploadedBy: {
      userId: { type: String, default: null },
      name: { type: String, default: null },
    },
  },
  { timestamps: true },
);

export default mongoose.model('DriveFile', driveFileSchema);