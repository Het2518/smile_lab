import mongoose from 'mongoose';

const { Schema } = mongoose;

const eventItemSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['conference', 'workshop', 'seminar', 'symposium', 'colloquium'],
      default: 'workshop',
    },
    description: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date },
    registrationUrl: { type: String, trim: true },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    isFeatured: { type: Boolean, default: false },
    coverImageUrl: { type: String, trim: true },
  },
  { timestamps: true },
);

eventItemSchema.index({ status: 1, startDate: -1 });

export const EventItem = mongoose.model('EventItem', eventItemSchema);
