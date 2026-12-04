import mongoose from 'mongoose';

const { Schema } = mongoose;

const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    affiliation: { type: String, trim: true, maxlength: 180 },
    inquiryType: {
      type: String,
      enum: ['general', 'phd_mtech', 'collaboration', 'industry', 'media'],
      default: 'general',
    },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    status: { type: String, enum: ['unread', 'read', 'archived'], default: 'unread' },
    adminNote: { type: String, trim: true, maxlength: 1000 },
    ipHash: { type: String },
  },
  { timestamps: true },
);

contactMessageSchema.index({ status: 1, createdAt: -1 });

export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
