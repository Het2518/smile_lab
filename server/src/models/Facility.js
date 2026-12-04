import mongoose from 'mongoose';

const { Schema } = mongoose;

const facilitySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['biosignal', 'computing', 'rehabilitation', 'imaging', 'workspace'],
      default: 'biosignal',
    },
    description: { type: String, required: true, trim: true },
    specifications: { type: [String], default: [] },
    imageUrl: { type: String, trim: true },
    status: {
      type: String,
      enum: ['available', 'in_setup', 'collaborative'],
      default: 'available',
    },
    isPublished: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

facilitySchema.index({ isPublished: 1, displayOrder: 1 });

export const Facility = mongoose.model('Facility', facilitySchema);
