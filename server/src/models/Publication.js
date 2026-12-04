import mongoose from 'mongoose';

const { Schema } = mongoose;

const publicationSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Journal', 'Conference', 'Chapter', 'Patent', 'Preprint'],
      required: true,
    },
    year: { type: Number, min: 1990, max: 2100 },
    authors: { type: [String], required: true, default: [] },
    highlightAuthor: { type: String, default: 'A. Vijayvargiya', trim: true },
    venue: { type: String, required: true, trim: true },
    doi: { type: String, trim: true },
    externalUrl: { type: String, trim: true },
    pdfUrl: { type: String, trim: true },
    pdfMediaId: { type: Schema.Types.ObjectId, ref: 'Media' },
    abstract: { type: String, trim: true },
    keywords: { type: [String], default: [] },
    researchAreaIds: [{ type: Schema.Types.ObjectId, ref: 'ResearchArea' }],
    researcherIds: [{ type: Schema.Types.ObjectId, ref: 'Researcher' }],
    patentNumber: { type: String, trim: true },
    patentStatus: { type: String, trim: true },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true },
);

publicationSchema.index({ category: 1, year: -1, isPublished: 1 });
publicationSchema.index({ isFeatured: 1, isPublished: 1 });
publicationSchema.index({ title: 'text', venue: 'text', authors: 'text', keywords: 'text' });

export const Publication = mongoose.model('Publication', publicationSchema);
