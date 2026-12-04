import mongoose from 'mongoose';

const { Schema } = mongoose;

const mediaSchema = new Schema(
  {
    filename: { type: String, required: true, trim: true },
    originalName: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true, trim: true },
    size: { type: Number, required: true, min: 0 },
    kind: { type: String, enum: ['image', 'pdf'], required: true },
    url: { type: String, required: true, trim: true },
    diskPath: { type: String, required: true, trim: true },
    altText: { type: String, default: '', trim: true },
    caption: { type: String, default: '', trim: true },
    category: {
      type: String,
      enum: ['gallery', 'profile', 'project', 'publication', 'branding', 'facility', 'other'],
      default: 'other',
    },
    isSeedAsset: { type: Boolean, default: false },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

mediaSchema.index({ kind: 1, category: 1, createdAt: -1 });

export const Media = mongoose.model('Media', mediaSchema);
