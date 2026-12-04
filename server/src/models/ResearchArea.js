import mongoose from 'mongoose';

const { Schema } = mongoose;

const researchAreaSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    shortTitle: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    introduction: { type: String, default: '', trim: true },
    motivation: { type: String, default: '', trim: true },
    objectives: { type: [String], default: [] },
    methodologies: { type: [String], default: [] },
    keywords: { type: [String], default: [] },
    iconKey: { type: String, default: 'activity', trim: true },
    accentColor: { type: String, trim: true },
    coverImageUrl: { type: String, trim: true },
    researcherIds: [{ type: Schema.Types.ObjectId, ref: 'Researcher' }],
    isFeatured: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

researchAreaSchema.index({ isPublished: 1, displayOrder: 1 });
researchAreaSchema.index({ title: 'text', summary: 'text', keywords: 'text' });

export const ResearchArea = mongoose.model('ResearchArea', researchAreaSchema);
