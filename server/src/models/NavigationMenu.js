import mongoose from 'mongoose';

const { Schema } = mongoose;

const navigationMenuSchema = new Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 60 },
    path: { type: String, required: true, trim: true, maxlength: 200 },
    location: { type: String, enum: ['header', 'footer'], default: 'header' },
    order: { type: Number, default: 0 },
    isVisible: { type: Boolean, default: true },
    isExternal: { type: Boolean, default: false },
  },
  { timestamps: true },
);

navigationMenuSchema.index({ location: 1, order: 1 });

export const NavigationMenu = mongoose.model('NavigationMenu', navigationMenuSchema);
